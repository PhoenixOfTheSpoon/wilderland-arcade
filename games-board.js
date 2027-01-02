(function(){
const A = window.Arcade, C = A.C, el = A.el;
const board = (host, bg=C.forest) => { const b = el('div',{width:'480px',height:'480px',background:bg,borderRadius:'12px',position:'relative',fontFamily:A.font,overflow:'hidden',userSelect:'none'}); host.appendChild(b); return b; };
const btn = (txt, fn) => { const b = el('button',{fontFamily:A.font,fontWeight:700,fontSize:'16px',padding:'12px 22px',borderRadius:'999px',border:'none',background:C.lime,color:C.forest,cursor:'pointer'},txt); b.onclick=fn; return b; };
const splash = (b, big, small, label, fn) => { const o = el('div',{position:'absolute',inset:0,background:'rgba(1,86,64,.9)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'12px',color:'#fff',textAlign:'center',zIndex:5});
  o.append(el('div',{fontSize:'34px',fontWeight:700,color:C.lime},big), el('div',{fontSize:'16px',fontWeight:500,maxWidth:'340px'},small), btn(label,()=>{o.remove();fn();})); b.appendChild(o); return o; };
const choice = (b, big, small, opts) => { const o = el('div',{position:'absolute',inset:0,background:'rgba(1,86,64,.92)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'12px',color:'#fff',textAlign:'center',zIndex:5});
  const row = el('div',{display:'flex',gap:'10px',flexWrap:'wrap',justifyContent:'center'});
  opts.forEach(([label,fn],i)=>{ const x = btn(label,()=>{o.remove();fn();}); if(i){x.style.background='transparent';x.style.color=C.lime;x.style.boxShadow='inset 0 0 0 2px '+C.lime;} row.appendChild(x); });
  o.append(el('div',{fontSize:'34px',fontWeight:700,color:C.lime},big), el('div',{fontSize:'16px',fontWeight:500,maxWidth:'340px'},small), row); b.appendChild(o); return o; };
A.ui = { board, btn, splash, choice };

/* 39m Games Polish lap 1, 41t lap 2 (pause, held save, Critters, the Long Trail): Memory Match. The rule lines (the deal, the score, the miss wait, Sneak Peek, the Learning pairs, memPerfect) are the old ones; drawing, keys, the card, records and looks are new. */
A.register('memory', { mount(host, api){
  const INK='#2B2A26', PAPER='#FBF7EE', TOUCH=('ontouchstart' in window)||(navigator.maxTouchPoints>0);
  const wrap=el('div',{width:'480px',height:'480px',margin:'0 auto',position:'relative'}); wrap.dataset.gp='mm-wrap'; host.appendChild(wrap);
  const b=el('div',{width:'480px',height:'480px',boxSizing:'border-box',background:'#17604A',backgroundImage:'repeating-linear-gradient(45deg,rgba(255,255,255,.04) 0 12px,rgba(0,0,0,0) 12px 24px)',border:'3px solid '+INK,boxShadow:'inset 0 0 0 7px #8A5A35, inset 0 0 0 9.5px '+INK,borderRadius:'12px',position:'relative',fontFamily:A.font,overflow:'hidden',userSelect:'none',display:'flex',flexDirection:'column',touchAction:'manipulation'}); wrap.appendChild(b);
  const cols=[C.lime,C.pink,C.sky,C.gold,C.lavender,C.peach,C.mint,C.orange,C.red,C.sand];
  const svg=(inner,sw)=>'<svg viewBox="0 0 48 48" width="100%" height="100%" fill="none" stroke="'+INK+'" stroke-width="'+(sw||2.6)+'" stroke-linejoin="round" stroke-linecap="round" style="display:block">'+inner+'</svg>';
  const PICS=[
    ['Pine','<rect x="21" y="36" width="6" height="8" fill="#8A5A35"/><path d="M24 4 L34 17 H29 L38 28 H32 L41 38 H7 L16 28 H10 L19 17 H14 Z" fill="#3F8F5A"/>'],
    ['Acorn','<path d="M12 22 C12 36 18 43 24 44 C30 43 36 36 36 22 Z" fill="#D9A45B"/><path d="M9 22 C9 13 16 9 24 9 C32 9 39 13 39 22 Z" fill="#8A5A35"/><path d="M24 9 V4"/>'],
    ['Mushroom','<path d="M19 26 H29 L31 42 H17 Z" fill="#F3E9D2"/><path d="M5 26 C5 13 14 6 24 6 C34 6 43 13 43 26 Z" fill="#C8503C"/><circle cx="16" cy="17" r="3" fill="#F3E9D2"/><circle cx="29" cy="13" r="2.6" fill="#F3E9D2"/><circle cx="33" cy="21" r="2.2" fill="#F3E9D2"/>'],
    ['Leaf','<path d="M8 40 C6 20 20 6 42 6 C42 28 28 42 8 40 Z" fill="#7FB24A"/><path d="M8 40 L32 16 M19 29 V19 M25 23 H35"/>'],
    ['Star','<path d="M24 4 L30 17 L44 19 L34 29 L36.5 43 L24 36.5 L11.5 43 L14 29 L4 19 L18 17 Z" fill="#E9B93A"/>'],
    ['Moon','<path d="M32 6 C20 6 10 14 10 25 C10 36 19 44 30 44 C35 44 39 42 42 39 C30 40 22 33 22 23 C22 15 26 9 32 6 Z" fill="#F1E3A0"/><circle cx="37" cy="18" r="1.8" fill="#F1E3A0"/>'],
    ['Flower',[0,1,2,3,4].map(i=>{ const a=i/5*6.2832-1.5708; return '<circle cx="'+(24+Math.cos(a)*11.5).toFixed(1)+'" cy="'+(24+Math.sin(a)*11.5).toFixed(1)+'" r="7.5" fill="#E58FA5"/>'; }).join('')+'<circle cx="24" cy="24" r="6.5" fill="#E9B93A"/>'],
    ['Berries','<path d="M24 7 C24 14 18 18 15 23 M24 7 C26 14 31 17 33 22"/><path d="M24 7 C30 3 37 5 39 10 C33 13 27 11 24 7 Z" fill="#7FB24A"/><circle cx="15" cy="32" r="9" fill="#6E5AA8"/><circle cx="33" cy="31" r="9" fill="#6E5AA8"/><circle cx="12" cy="29" r="2" fill="#F3E9D2" stroke="none"/><circle cx="30" cy="28" r="2" fill="#F3E9D2" stroke="none"/>'],
    ['Campfire','<rect x="6" y="37" width="36" height="7" rx="3.5" fill="#8A5A35"/><path d="M24 4 C30 12 36 17 36 25 C36 32 31 37 24 37 C17 37 12 32 12 25 C12 21 15 18 17 14 C19 18 20 19 22 19 C22 13 22 9 24 4 Z" fill="#E8843A"/><path d="M24 22 C27 26 29 27 29 30 C29 33 27 35 24 35 C21 35 19 33 19 30 C19 27 22 26 24 22 Z" fill="#F4D35E"/>'],
    ['Tent','<path d="M24 8 L44 40 H4 Z" fill="#5B9EC9"/><path d="M24 21 L33 40 H15 Z" fill="#2F4B5C"/><path d="M24 8 V3 M2 40 H46"/>']
  ];
  const CAMP=[
    ['Lantern','<path d="M18 14 H30 L33 36 H15 Z" fill="#F4D35E"/><rect x="13" y="36" width="22" height="6" rx="2" fill="#6B7A86"/><rect x="16" y="9" width="16" height="5" rx="2" fill="#6B7A86"/><path d="M19 9 C19 2 29 2 29 9"/><path d="M24 20 C27 24 27 28 24 31 C21 28 21 24 24 20 Z" fill="#E8843A"/>'],
    ['Canoe','<path d="M38 5 L22 21"/><path d="M38 5 C43 6 44 11 41 14 L34 9 Z" fill="#D9A45B"/><path d="M3 22 C10 26 38 26 45 22 C43 33 36 38 24 38 C12 38 5 33 3 22 Z" fill="#C8503C"/><path d="M14 25 V36 M34 25 V36"/>'],
    ['Boot','<path d="M16 5 H29 V24 C36 25 42 28 42 35 V38 H10 V30 C10 26 16 24 16 18 Z" fill="#8A5A35"/><rect x="8" y="38" width="36" height="5" rx="2" fill="#2F4B5C"/><path d="M21 12 H29 M21 18 H29"/>'],
    ['Compass','<circle cx="24" cy="27" r="17" fill="#F3E9D2"/><path d="M24 15 L29 27 H19 Z" fill="#C8503C"/><path d="M19 27 H29 L24 39 Z" fill="#6B7A86"/><circle cx="24" cy="6" r="3" fill="#E9B93A"/>'],
    ['Backpack','<path d="M18 12 C18 3 30 3 30 12"/><rect x="10" y="12" width="28" height="31" rx="8" fill="#3F8F5A"/><rect x="15" y="27" width="18" height="11" rx="3" fill="#7FB24A"/><path d="M10 21 H38"/>'],
    ['Mug','<path d="M32 19 C42 19 42 33 32 33"/><path d="M9 14 H33 V34 C33 39 28 43 21 43 C14 43 9 39 9 34 Z" fill="#5B9EC9"/><path d="M16 9 C14 6 18 5 16 2 M25 9 C23 6 27 5 25 2"/>'],
    ['Map','<path d="M5 10 L17 6 L31 10 L43 6 V38 L31 42 L17 38 L5 42 Z" fill="#F1E3A0"/><path d="M17 6 V38 M31 10 V42"/><path d="M8 30 L13 25 M21 17 L27 23 M21 23 L27 17" stroke="#C8503C"/>'],
    ['Axe','<path d="M11 44 L29 10" stroke-width="8"/><path d="M11 44 L29 10" stroke-width="3.4" stroke="#D9A45B"/><path d="M23 7 L37 13 C42 19 42 26 38 31 L30 17 Z" fill="#6B7A86"/>'],
    ['Mountain','<path d="M3 42 L19 11 L28 28 L33 20 L45 42 Z" fill="#6B7A86"/><path d="M19 11 L13 23 L17 21 L20 25 L23 20 L25.5 23 Z" fill="#FBF7EE"/>'],
    ['Fish','<path d="M34 24 L45 14 V34 Z" fill="#E8843A"/><path d="M4 24 C11 11 28 11 36 24 C28 37 11 37 4 24 Z" fill="#E8843A"/><circle cx="13" cy="22" r="1.9" fill="#2B2A26" stroke="none"/><path d="M22 16 C25 21 25 27 22 32"/>']
  ];
  const CRIT=[
    ['Fox','<path d="M6 8 L18 16 H30 L42 8 L40 26 C38 36 30 43 24 43 C18 43 10 36 8 26 Z" fill="#E8843A"/><path d="M8 26 C13 29 19 33 24 43 C29 33 35 29 40 26 C38 36 30 43 24 43 C18 43 10 36 8 26 Z" fill="#FBF7EE"/><circle cx="17" cy="24" r="1.9" fill="#2B2A26" stroke="none"/><circle cx="31" cy="24" r="1.9" fill="#2B2A26" stroke="none"/><path d="M21.5 38.5 H26.5 L24 42 Z" fill="#2B2A26"/>'],
    ['Owl','<path d="M10 9 L16 14 C21 11 27 11 32 14 L38 9 V28 C38 37 32 44 24 44 C16 44 10 37 10 28 Z" fill="#8A5A35"/><circle cx="17.5" cy="23" r="6" fill="#F3E9D2"/><circle cx="30.5" cy="23" r="6" fill="#F3E9D2"/><circle cx="17.5" cy="23" r="1.9" fill="#2B2A26" stroke="none"/><circle cx="30.5" cy="23" r="1.9" fill="#2B2A26" stroke="none"/><path d="M21.5 29 H26.5 L24 34 Z" fill="#E9B93A"/>'],
    ['Frog','<circle cx="14" cy="14" r="7" fill="#7FB24A"/><circle cx="34" cy="14" r="7" fill="#7FB24A"/><path d="M5 28 C5 19 14 15 24 15 C34 15 43 19 43 28 C43 37 35 42 24 42 C13 42 5 37 5 28 Z" fill="#7FB24A"/><circle cx="14" cy="13" r="2" fill="#2B2A26" stroke="none"/><circle cx="34" cy="13" r="2" fill="#2B2A26" stroke="none"/><path d="M13 30 C18 35 30 35 35 30"/>'],
    ['Rabbit','<path d="M17 22 C12 12 13 3 17 3 C21 3 22 12 21 21 Z" fill="#F3E9D2"/><path d="M31 22 C36 12 35 3 31 3 C27 3 26 12 27 21 Z" fill="#F3E9D2"/><circle cx="24" cy="31" r="13" fill="#F3E9D2"/><circle cx="19" cy="29" r="1.9" fill="#2B2A26" stroke="none"/><circle cx="29" cy="29" r="1.9" fill="#2B2A26" stroke="none"/><path d="M22 34 H26 L24 36.5 Z" fill="#E58FA5"/>'],
    ['Bear','<circle cx="11" cy="13" r="6.5" fill="#8A5A35"/><circle cx="37" cy="13" r="6.5" fill="#8A5A35"/><circle cx="24" cy="26" r="17" fill="#8A5A35"/><ellipse cx="24" cy="32" rx="8" ry="6.5" fill="#D9A45B"/><circle cx="17" cy="22" r="1.9" fill="#2B2A26" stroke="none"/><circle cx="31" cy="22" r="1.9" fill="#2B2A26" stroke="none"/><path d="M21.5 29 H26.5 L24 32 Z" fill="#2B2A26"/>'],
    ['Snail','<path d="M3 41 C3 37 8 36 12 36 H34 C36 30 36 24 38 18 C39 14 44 15 43 19 C42 26 43 34 41 41 Z" fill="#D9A45B"/><circle cx="20" cy="25" r="14" fill="#C8503C"/><path d="M20 25 C20 21 26 21 26 26 C26 32 15 33 14 25 C13 18 22 15 27 18"/><path d="M39 16 L37 9 M42 16 L44 9"/>'],
    ['Ladybird','<circle cx="24" cy="12" r="7" fill="#2F4B5C"/><path d="M6 28 C6 17 14 12 24 12 C34 12 42 17 42 28 C42 38 34 44 24 44 C14 44 6 38 6 28 Z" fill="#C8503C"/><path d="M24 12 V44"/><circle cx="15" cy="24" r="3" fill="#2B2A26" stroke="none"/><circle cx="33" cy="24" r="3" fill="#2B2A26" stroke="none"/><circle cx="16" cy="35" r="2.6" fill="#2B2A26" stroke="none"/><circle cx="32" cy="35" r="2.6" fill="#2B2A26" stroke="none"/>'],
    ['Butterfly','<path d="M24 24 C18 8 4 6 5 18 C6 26 14 27 24 24 Z" fill="#6E5AA8"/><path d="M24 24 C30 8 44 6 43 18 C42 26 34 27 24 24 Z" fill="#6E5AA8"/><path d="M24 24 C16 26 8 30 11 38 C14 44 22 38 24 24 Z" fill="#E58FA5"/><path d="M24 24 C32 26 40 30 37 38 C34 44 26 38 24 24 Z" fill="#E58FA5"/><path d="M24 15 V39" stroke-width="5.5"/><path d="M24 15 L20 7 M24 15 L28 7"/>'],
    ['Hedgehog','<path d="M10 40 L6 30 L10 27 L8 19 L14 20 L16 11 L22 15 L27 8 L31 15 L37 12 L37 20 L43 21 L40 28 L44 34 L38 40 Z" fill="#8A5A35"/><path d="M4 37 C9 27 19 27 23 32 C26 36 24 40 20 40 H8 C5 40 4 39 4 37 Z" fill="#D9A45B"/><circle cx="5.5" cy="37" r="1.8" fill="#2B2A26" stroke="none"/><circle cx="14" cy="33" r="1.7" fill="#2B2A26" stroke="none"/>'],
    ['Duck','<path d="M12 23 C7 40 18 44 28 44 C38 44 45 38 44 26 C36 30 26 30 21 22 Z" fill="#E9B93A"/><circle cx="16" cy="15" r="9" fill="#E9B93A"/><path d="M8 12 L1 16 L8 19 Z" fill="#E8843A"/><circle cx="15" cy="13" r="1.8" fill="#2B2A26" stroke="none"/><path d="M24 34 C28 38 34 38 38 34"/>']
  ];
  const ALLP=PICS.concat(CAMP,CRIT);
  const SETS=[{k:'forest',n:'Forest',need:0,p:PICS},{k:'camp',n:'Camp',need:5,p:CAMP},{k:'crit',n:'Critters',need:12,p:CRIT}];
  const fern='<path d="M24 44 V7"/>'+[13,21,29].map((y,i)=>{ const w=9+i*2.5; return '<path d="M24 '+y+' C'+(24-w*.5)+' '+(y-6)+' '+(24-w)+' '+(y-4)+' '+(24-w-2)+' '+(y+1)+' C'+(24-w*.6)+' '+(y+4)+' '+(24-w*.2)+' '+(y+3)+' 24 '+y+' Z" fill="#9BD08A"/><path d="M24 '+(y+3)+' C'+(24+w*.5)+' '+(y-3)+' '+(24+w)+' '+(y-1)+' '+(24+w+2)+' '+(y+4)+' C'+(24+w*.6)+' '+(y+7)+' '+(24+w*.2)+' '+(y+6)+' 24 '+(y+3)+' Z" fill="#9BD08A"/>'; }).join('');
  /* 45m lap 4: Long Trail medals, read from the best score players already have (tb); nothing new is stored. The Crown card back opens with the gold medal. */
  const TMED=[1000,2500,5000], MEDN=['','Bronze','Silver','Gold'], MEDC=['','#C98A55','#C9CED3','#E9B93A'], medOf=v=>v>=TMED[2]?3:v>=TMED[1]?2:v>=TMED[0]?1:0, medT=()=>medOf(REC.tb||0), crownOpen=()=>medT()>=3;
  const n3=v=>String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g,',');
  const medal=t=>t?'<path d="M14 3 H23 L27 21 H18 Z" fill="#C8503C"/><path d="M25 3 H34 L30 21 H21 Z" fill="#5B9EC9"/><circle cx="24" cy="31" r="13.5" fill="'+MEDC[t]+'"/><circle cx="24" cy="31" r="7.5" stroke-width="2"/>':'<circle cx="24" cy="31" r="13.5" stroke-dasharray="4 4.5" stroke-width="2.4"/>';
  const medLine=()=>{ const m=medT(); return m>=3?'Gold medal on the Long Trail':(m?MEDN[m]+' medal · ':'')+MEDN[m+1]+' medal at '+n3(TMED[m])+' points'; };
  const SK=[
    {k:'plain',n:'Pine Green',need:0,bg:'#2F8F5F',art:'<path d="M24 6 L42 24 L24 42 L6 24 Z" fill="#57B37F"/><path d="M24 16 L32 24 L24 32 L16 24 Z" fill="#F3E9D2"/>'},
    {k:'fern',n:'Fern',need:3,bg:'#356F7A',art:fern},
    {k:'acorn',n:'Acorn',need:8,bg:'#B5713F',art:PICS[1][1]},
    {k:'star',n:'Gold Star',need:15,bg:'#5B4A8A',art:PICS[4][1]},
    {k:'trail',n:'Trail',need:0,why:'Trail: 3 tables',ok:()=>(REC.tt||0)>=B_NEED,bg:'#2F4B5C',art:'<path d="M12 45 C12 34 36 33 36 23 C36 14 15 15 15 5" stroke-width="10"/><path d="M12 45 C12 34 36 33 36 23 C36 14 15 15 15 5" stroke="#F1E3A0" stroke-width="5"/><path d="M33 22 V5"/><path d="M33 5 L45 9 L33 13 Z" fill="#E8843A"/>'},
    {k:'crown',n:'Crown',need:0,why:'Gold medal',ok:()=>crownOpen(),bg:'#7A2E3A',art:'<path d="M7 35 L5 13 L16 24 L24 8 L32 24 L43 13 L41 35 Z" fill="#E9B93A"/><rect x="7" y="35" width="34" height="7" rx="2.5" fill="#E9B93A"/><circle cx="24" cy="28" r="3" fill="#C8503C"/>'},
    /* 49x lap 6: the Medal card back, open at 12 medal points (M_NEED); nothing new is stored for it */
    {k:'medal',n:'Medal',need:0,why:'12 medal pts',ok:()=>medalOpen(),bg:'#24555C',art:'<path d="M12 2 H22 L27 20 H17 Z" fill="#C8503C"/><path d="M26 2 H36 L31 20 H21 Z" fill="#F3E9D2"/><circle cx="24" cy="31" r="14" fill="#E9B93A"/><path transform="translate(13.2 20.4) scale(.45)" stroke-width="5" d="M24 5 L29.5 17.5 L43 19 L33 28 L36 41.5 L24 34.5 L12 41.5 L15 28 L5 19 L18.5 17.5 Z" fill="#FBF7EE"/>'}
  ];
  /* 43w lap 3: B_NEED = tables in one Long Trail walk for the Trail card back. Two Players (duel): one table of 20 cards, turns, own records (dg d1 d2 d0 dp dr), never saved, pays nothing. */
  const B_NEED=3, D_NEED=3, D_NP=10, PC=['#5E9A3A','#D9708C'], PBG=['#E6F0D2','#F8E1E7'], PB=[PICS[3][1],PICS[6][1]];
  const pico=(pl,w)=>'<span style="display:inline-block;width:'+(w||14)+'px;height:'+(w||14)+'px;vertical-align:-2px;margin-right:4px">'+svg(PB[pl],3.6)+'</span>';
  const padlock='<path d="M15 22 V15 C15 4 33 4 33 15 V22"/><rect x="9" y="22" width="30" height="22" rx="4" fill="#E9B93A"/><path d="M24 30 V36"/>';
  const tick='<circle cx="24" cy="24" r="19" fill="#3F8F5A"/><path d="M14 25 L21 32 L34 17" stroke="#FBF7EE" stroke-width="5"/>';
  /* records: this device only, nothing in it ever goes down */
  const RK='wl-memory-rec'; let REC={g:0,pf:0,pr:0,st:0,bs:{},bm:{},bt:{},sk:'plain',ps:'forest',tb:0,tt:0,tg:0,dg:0,d1:0,d2:0,d0:0,dp:0,dr:0}, recBad=false;
  try{ const t=localStorage.getItem(RK); if(t){ const o=JSON.parse(t); if(o&&typeof o=='object'){ REC=Object.assign(REC,o); ['bs','bm','bt'].forEach(k=>{ if(!REC[k]||typeof REC[k]!='object')REC[k]={}; }); } else recBad=true; } }catch(e){ recBad=true; }
  const recSave=()=>{ if(recBad)return; try{ localStorage.setItem(RK,JSON.stringify(REC)); }catch(e){} };
  const earned=s=>s.ok?s.ok():(REC.g||0)>=s.need, skNow=()=>{ const s=SK.find(x=>x.k==REC.sk); return s&&earned(s)?s:SK[0]; }, psNow=()=>{ const s=SETS.find(x=>x.k==REC.ps); return s&&earned(s)?s:SETS[0]; };
  const fmtT=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  let dead=false; const tos=new Set(), later=(fn,ms)=>{ const id=setTimeout(()=>{ tos.delete(id); if(!dead)fn(); },ms); tos.add(id); return id; };
  let st='ready', ov=null, ovGo=null, overT=0, helpEl=null, cards=[], snap=null, G=null, cur=0, kb=false, colsN=4;
  /* 41t lap 2: held = a saved game that waits (or could not be read): it is handed back as it was until a Memory Match game has a move in it. pauseAt stops the clock. trail = the Long Trail (own records, never saved, pays nothing). */
  let held=null, pauseAt=0, peeking=false, trail=null, duel=null, duelFirst=0, kbT=0, helpT=0;
  const now=()=>pauseAt||Date.now();
  const TNP=[6,8,10,12,15], tnp=n=>TNP[Math.min(n,TNP.length-1)], T_NEED=2, T_START=10, trailOk=()=>(REC.g||0)>=T_NEED, duelOk=()=>(REC.g||0)>=D_NEED;
  /* 47i lap 5: six medals read from the records players already have (nothing new is stored for them), a Medals page, the Night Table for 6 medal points (nt), End the walk / End the game on the pause screen of the Long Trail and Two Players, banners wait in a line instead of replacing each other */
  const MDS=[{k:'g',n:'Table Clearer',lab:'Tables cleared',lim:[5,20,50]},{k:'pf',n:'Perfect Memory',lab:'Perfect games',lim:[1,5,15]},{k:'st',n:'Row Maker',lab:'Most pairs in a row',lim:[3,4,6]},{k:'bs',n:'Sharp Eye',lab:'Best score on a table',lim:[300,500,650]},{k:'tb',n:'Trail Walker',lab:'Best Long Trail score',lim:TMED,old:1},{k:'dg',n:'Good Sport',lab:'Two Players games',lim:[1,5,15]}];
  const mdVal=e=>{ if(e.k=='bs'){ let m=0; for(const k in REC.bs){ const v=REC.bs[k]; if(typeof v=='number'&&v>m)m=v; } return m; } const v=REC[e.k]; return typeof v=='number'&&v>0?v:0; };
  const mdOf=e=>{ if(recBad)return 0; const v=mdVal(e); return v>=e.lim[2]?3:v>=e.lim[1]?2:v>=e.lim[0]?1:0; };
  const mPts=()=>MDS.reduce((n,e)=>n+mdOf(e),0), N_NEED=6, nightOpen=()=>mPts()>=N_NEED, nightNow=()=>REC.nt==1&&nightOpen(), M_NEED=12, medalOpen=()=>mPts()>=M_NEED;
  const md0={}; let pts0=0, newMd={}, nightNew=false, nightOn=false, gave=false, backNew=false, arm=0; const sit=[0,0,0];
  /* 49x lap 6: DB_NEED = finished Two Players games that open the big table (30 cards, REC.db 0 | 1); sit = this visit's Two Players wins and ties; arm = End the walk / End the game asks twice (3 s) */
  const DB_NEED=2, D_BIG=15, bigOpen=()=>(REC.dg||0)>=DB_NEED&&!recBad, bigNow=()=>REC.db==1&&bigOpen();
  const mdFill=()=>{ MDS.forEach(e=>{ md0[e.k]=mdOf(e); }); pts0=mPts(); }; mdFill();
  const STAR='M24 5 L29.5 17.5 L43 19 L33 28 L36 41.5 L24 34.5 L12 41.5 L15 28 L5 19 L18.5 17.5 Z';
  const NIGHTBG='url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="132" height="132" viewBox="0 0 132 132" fill="#E6D48A" stroke="#18222F" stroke-width="1.5" stroke-linejoin="round"><path transform="translate(8 6) scale(.5)" d="'+STAR+'"/><path transform="translate(82 70) scale(.4)" d="'+STAR+'"/><circle cx="92" cy="24" r="2.6"/><circle cx="34" cy="96" r="2.2"/><circle cx="60" cy="56" r="1.8"/><circle cx="118" cy="112" r="1.8"/></svg>')+'")';
  const nightPic=on=>'<svg viewBox="0 0 66 44" width="66" height="44" fill="none" stroke="'+INK+'" stroke-width="2.4" stroke-linejoin="round" style="display:block"><rect x="1.5" y="1.5" width="63" height="41" rx="7" fill="#8A5A35"/><rect x="6" y="6" width="54" height="32" rx="4" fill="'+(on?'#263E57':'#17604A')+'"/>'+[0,1,2].map(i=>'<rect x="'+(11+i*16)+'" y="11" width="12" height="17" rx="3" fill="#2F8F5F"/>').join('')+(on?'<path transform="translate(8 26) scale(.2)" stroke-width="7" d="'+STAR+'" fill="#E6D48A"/><path transform="translate(47 27) scale(.22)" stroke-width="7" d="'+STAR+'" fill="#E6D48A"/><circle cx="33" cy="33.5" r="1.6" fill="#E6D48A" stroke-width="1.2"/>':'')+'</svg>';
  const feltPaint=()=>{ nightOn=nightNow(); b.style.backgroundColor=nightOn?'#263E57':'#17604A'; b.style.backgroundImage=(nightOn?NIGHTBG+',':'')+'repeating-linear-gradient(45deg,rgba(255,255,255,.04) 0 12px,rgba(0,0,0,0) 12px 24px)'; b.dataset.night=nightOn?1:0; }; feltPaint();
  const banQ=[]; let banEl=null;
  const banShow=()=>{ banEl=null; if(dead)return; const n=banQ.shift(); if(!n)return; const [m,t1,t2]=n;
    const bn=el('div',{position:'absolute',left:'50%',top:'8%',transform:'translate(-50%,-50%)',background:'#FFF6D6',border:'3px solid '+INK,borderRadius:'14px',padding:'6px 16px 6px 10px',color:C.forest,zIndex:9,pointerEvents:'none',whiteSpace:'nowrap',boxShadow:'0 4px 0 '+INK,display:'flex',alignItems:'center',gap:'8px',textAlign:'left'}); bn.dataset.gp='mm-medpop'; bn.dataset.tier=m;
    const i=el('span',{width:m>0?'34px':m<0?'30px':'48px',height:m>0?'34px':'32px',display:'block',flex:'none'}); i.innerHTML=m>0?svg(medal(m),3):m<0?'<div style="width:24px;height:30px;margin:0 auto;border-radius:6px;border:2px solid '+INK+';background:'+SK[6].bg+';display:flex;align-items:center;justify-content:center;box-sizing:border-box"><div style="width:19px">'+svg(SK[6].art,3.4)+'</div></div>':nightPic(1).replace('width="66" height="44"','width="48" height="32"'); const tx=el('div',{}); tx.append(el('div',{fontSize:'16px',fontWeight:700},t1),el('div',{fontSize:'12px',fontWeight:500},t2)); bn.append(i,tx); b.appendChild(bn); banEl=bn;
    A.tone(784,.1,'triangle',.05,.12); later(()=>A.tone(1047,.16,'triangle',.05,.18),130); later(()=>{ bn.remove(); banShow(); },banQ.length?1150:1900); };
  const ban=(m,t1,t2)=>{ if(banQ.length>=9)return; banQ.push([m,t1,t2]); if(!banEl)banShow(); };
  const ptsNews=()=>{ const p=mPts(); if(pts0<N_NEED&&p>=N_NEED&&REC.nt==null&&!recBad){ REC.nt=1; nightNew=true; feltPaint(); ban(0,'NEW: THE NIGHT TABLE','The Medals page turns it on and off'); recSave(); }
    if(pts0<M_NEED&&p>=M_NEED&&!recBad){ REC.sk='medal'; backNew=true; ban(-1,'NEW CARD BACK: MEDAL',M_NEED+' medal points · on your cards from the next deal'); recSave(); } pts0=p; };
  const medNews=()=>{ MDS.forEach(e=>{ const t=mdOf(e); if(t>md0[e.k]){ md0[e.k]=t; if(!e.old){ ban(t,MEDN[t].toUpperCase()+' MEDAL: '+e.n.toUpperCase(),e.lab+': '+n3(e.lim[t-1])); newMd[e.k]=MEDN[t]+' medal: '+e.n; } } }); ptsNews(); };
  const newLine=()=>{ const L=Object.keys(newMd); return L.length==1?'New: '+newMd[L[0]]:L.length?L.length+' new medals':null; }, nightLine=()=>nightNew?'New: the Night Table':null, backLine=()=>backNew?'New card back: Medal':null;
  const canGive=()=>st=='pause'&&!!(trail||duel)&&!helpEl&&!!G, giveUp=()=>{ if(!canGive()||performance.now()<overT)return false; if(!(performance.now()<arm)){ arm=performance.now()+3000; givePaint(); A.tone(330,.08,'triangle',.05,.1); later(givePaint,3060); return false; } arm=0; G.end(); return true; };
  const givePaint=()=>{ const x=ov&&ov.querySelector('[data-gp=mm-give]'); if(!x)return; const on=performance.now()<arm; if(!on)arm=0; x.dataset.arm=on?1:0; x.textContent=on?(TOUCH?'Sure? Tap again':'Sure? Press G again'):(trail?'End the walk':'End the game'); x.style.background=on?'#C8503C':'transparent'; x.style.color=on?'#fff':C.lime; x.style.boxShadow=on?'inset 0 0 0 2px '+INK:'inset 0 0 0 2px '+C.lime; };
  /* HUD */
  const hud=el('div',{flex:'none',display:'flex',gap:'5px',justifyContent:'center',alignItems:'center',padding:'14px 14px 0'}); b.appendChild(hud);
  const pill=(k)=>{ const p=el('div',{background:PAPER,border:'2px solid '+INK,borderRadius:'999px',padding:'2px 9px',fontSize:'12px',fontWeight:700,color:C.forest,whiteSpace:'nowrap'}); p.dataset.gp='mm-'+k; hud.appendChild(p); return p; };
  const hP=pill('pairs'), hM=pill('moves'), hX=pill('misses'), hT=pill('time');
  const pb=el('button',{flex:'none',width:'26px',height:'26px',padding:'3px',borderRadius:'50%',border:'2px solid '+INK,background:PAPER,cursor:'pointer',boxSizing:'border-box',margin:'0 0 0 2px'}); pb.dataset.gp='mm-pause'; pb.title='Pause'; pb.setAttribute('aria-label','Pause'); pb.innerHTML=svg('<path d="M17 11 V37 M31 11 V37" stroke-width="8"/>'); pb.onclick=e=>{ e.stopPropagation(); pb.blur(); pause(); }; hud.appendChild(pb);
  const gridBox=el('div',{flex:'1',position:'relative',minHeight:0}); b.appendChild(gridBox);
  const hudShow=()=>{ const g=G; hP.style.background=hM.style.background=PAPER; hT.style.display='';
    if(g&&g.D){ const D=g.D; hP.innerHTML=pico(0)+'PLAYER 1: '+D.sc[0]; hM.innerHTML=pico(1)+'PLAYER 2: '+D.sc[1]; hX.textContent='TURN: PLAYER '+(D.turn+1); hX.style.background=PAPER; hT.style.display='none'; (D.turn?hM:hP).style.background='#FFE9A6'; hP.dataset.on=D.turn?0:1; hM.dataset.on=D.turn?1:0; return; }
    if(g&&g.T){ const T=g.T; hP.textContent='PAIRS '+g.found()+' / '+g.NP; hM.textContent='TABLE '+(T.tn+1); hX.textContent='MISSES LEFT '+Math.max(0,T.left); hT.textContent=T.score+' PTS'; hX.style.background=T.left<=3?'#F6C9BD':PAPER; return; } hX.style.background=PAPER; hP.textContent='PAIRS '+(g?g.found():0)+' / '+(g?g.NP:A.D(6,8,10)); hM.textContent='MOVES '+(g?g.moves():0); hX.textContent='MISSES '+(g?g.misses():0); hT.textContent='TIME '+fmtT(g?g.secs():0); };
  const iv=setInterval(()=>{ if(st=='play')hudShow(); },500);
  const ring=()=>{ cards.forEach(([c],i)=>{ c.style.boxShadow=(kb&&st=='play'&&i==cur)?'0 0 0 4px '+C.gold:''; }); };
  const pop=(c,txt,col)=>{ const r=c.getBoundingClientRect(), br=b.getBoundingClientRect(), k=br.width/480||1;
    const p=el('div',{position:'absolute',left:((r.left+r.width/2-br.left)/k-70)+'px',top:((r.top-br.top)/k+6)+'px',width:'140px',textAlign:'center',fontSize:'15px',fontWeight:700,color:col||PAPER,textShadow:'0 2px 0 '+INK+',0 -1px 0 '+INK+',1px 0 0 '+INK+',-1px 0 0 '+INK,zIndex:8,pointerEvents:'none',transition:'transform .8s ease-out, opacity .8s ease-in'},txt); p.dataset.gp='mm-pop'; b.appendChild(p);
    if(!A.lowFx)requestAnimationFrame(()=>{ p.style.transform='translateY(-26px)'; p.style.opacity=0; }); later(()=>p.remove(),850); };
  const sparks=(c,col)=>{ if(A.lowFx)return; const r=c.getBoundingClientRect(), br=b.getBoundingClientRect(), k=br.width/480||1, cx=(r.left+r.width/2-br.left)/k, cy=(r.top+r.height/2-br.top)/k;
    for(let i=0;i<8;i++){ const a=i/8*6.283+.3, d=44+Math.random()*22, s=el('div',{position:'absolute',left:(cx-4)+'px',top:(cy-4)+'px',width:'8px',height:'8px',borderRadius:i%2?'50%':'2px',background:i%2?col:PAPER,border:'1.5px solid '+INK,zIndex:7,pointerEvents:'none',transition:'transform .6s cubic-bezier(.2,.7,.3,1), opacity .6s ease-in'}); s.dataset.gp='mm-spark';
      b.appendChild(s); requestAnimationFrame(()=>{ s.style.transform='translate('+Math.round(Math.cos(a)*d)+'px,'+Math.round(Math.sin(a)*d)+'px) rotate(140deg)'; s.style.opacity=0; }); later(()=>s.remove(),700); } };
  const face=(c,on)=>{ c._in.style.transition=A.lowFx?'none':'transform .24s ease'; c._in.style.transform=on?'rotateY(180deg)':''; };
  const done=(c,v,pl)=>{ c._f.style.background='#E6F0D2'; c._f.style.boxShadow='inset 0 0 0 4px '+cols[v%10]; c._tk.style.display='block'; c.style.cursor='default';
    if(pl!=null){ c._f.style.background=PBG[pl]; c._f.style.boxShadow='inset 0 0 0 4px '+PC[pl]; c._tk.innerHTML=svg(PB[pl],3.4); c._tk.style.width=c._tk.style.height='21px'; c._tk.style.right=c._tk.style.top='4px'; c.dataset.pl=pl; } };
  const backArt=(look)=>svg(look.art);
  const screen=(big,lines,btns,tint,med)=>{ if(ov)ov.remove(); ov=el('div',{position:'absolute',inset:0,background:tint||'rgba(1,60,45,.9)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'7px',color:'#fff',textAlign:'center',zIndex:5,borderRadius:'9px',padding:'0 26px'}); ov.dataset.gp='mm-screen';
    { const tt=el('div',{fontSize:'32px',fontWeight:700,color:C.lime,margin:'0 0 4px',display:'flex',alignItems:'center',gap:'8px',justifyContent:'center'}); if(med){ const m=el('span',{width:'36px',height:'36px',display:'block',flex:'none'}); m.dataset.gp='mm-smed'; m.dataset.tier=med; m.innerHTML=svg(medal(med),3); tt.appendChild(m); } tt.appendChild(document.createTextNode(big)); ov.appendChild(tt); }
    lines.forEach(t=>{ if(t)ov.appendChild(el('div',{fontSize:'15px',fontWeight:500,lineHeight:1.25},t)); });
    const row=el('div',{display:'flex',gap:'10px',flexWrap:'wrap',justifyContent:'center',margin:'8px 0 0'});
    btns.forEach(([label,fn],i)=>{ const x=A.ui.btn(label,()=>{ if(performance.now()<overT)return; fn(); }); if(i){ x.style.background='transparent'; x.style.color=C.lime; x.style.boxShadow='inset 0 0 0 2px '+C.lime; } row.appendChild(x); });
    ovGo=btns[0][1]; ov.appendChild(row);
    const hb=el('button',{fontFamily:A.font,fontWeight:700,fontSize:'13px',padding:'7px 16px',borderRadius:'999px',border:'2px solid '+INK,background:PAPER,color:C.forest,cursor:'pointer',margin:'6px 0 0'},'How to play'); hb.dataset.gp='help'; hb.onclick=e=>{ e.stopPropagation(); hb.blur(); openHelp(); };
    const r2=el('div',{display:'flex',gap:'7px',flexWrap:'wrap',justifyContent:'center',alignItems:'center',margin:'6px 0 0'}); hb.style.margin='0'; r2.appendChild(hb);
    if(st!='saved'&&st!='pause'){ const tb=el('button',{fontFamily:A.font,fontWeight:700,fontSize:'13px',padding:'7px 14px',borderRadius:'999px',border:'2px solid '+INK,background:trailOk()?C.gold:PAPER,color:C.forest,cursor:'pointer',display:'flex',alignItems:'center',gap:'5px'}); tb.dataset.gp='mm-trail'; tb.dataset.ok=trailOk()?1:0;
      if(!trailOk()){ const lk=el('span',{width:'15px',height:'15px',display:'block'}); lk.innerHTML=svg(padlock,3.4); tb.appendChild(lk); } tb.appendChild(document.createTextNode('Long Trail')); tb.dataset.med=medT(); if(trailOk()&&medT()){ const mi=el('span',{width:'17px',height:'17px',display:'block',margin:'-2px -4px -2px 0'}); mi.innerHTML=svg(medal(medT()),3.6); tb.appendChild(mi); }
      tb.onclick=e=>{ e.stopPropagation(); tb.blur(); if(performance.now()<overT)return; if(trailOk())startTrail(); else openHelp(1); }; r2.appendChild(tb);
      const db=el('button',{fontFamily:A.font,fontWeight:700,fontSize:'13px',padding:'7px 14px',borderRadius:'999px',border:'2px solid '+INK,background:duelOk()?'#F3C3CF':PAPER,color:C.forest,cursor:'pointer',display:'flex',alignItems:'center',gap:'5px'}); db.dataset.gp='mm-duel'; db.dataset.ok=duelOk()?1:0;
      if(!duelOk()){ const lk=el('span',{width:'15px',height:'15px',display:'block'}); lk.innerHTML=svg(padlock,3.4); db.appendChild(lk); } db.appendChild(document.createTextNode('Two Players'));
      db.onclick=e=>{ e.stopPropagation(); db.blur(); if(performance.now()<overT)return; if(duelOk())startDuel(); else openHelp(2); }; r2.appendChild(db); }
    ov.appendChild(r2);
    if(!TOUCH){ const hk=el('div',{fontSize:'11px',fontWeight:500,opacity:.85,margin:'2px 0 0'},'H opens How to play'); hk.dataset.gp='mm-hkey'; ov.appendChild(hk); }
    b.appendChild(ov); };
  const unscreen=()=>{ if(ov){ ov.remove(); ov=null; } ovGo=null; };
  const start = (R,T,D) => {
    unscreen(); gridBox.innerHTML=''; pauseAt=0; peeking=false; trail=T||null; duel=D||null; if(R)held=null; gave=false; arm=0; if(!T||!T.tn){ newMd={}; nightNew=false; backNew=false; }
    const NP=T?tnp(T.tn):D?(D.np||D_NP):R?R.NP:A.D(6,8,10), deck = R?R.deck.slice():[...Array(NP*2)].map((_,i)=>i%NP).sort(()=>Math.random()-.5);
    let open=[], found=0, moves=R?R.moves:0, lock=false, t0=Date.now()-(R?R.el*1000:0), matched=new Set(R?R.matched:[]), endS=null; cards=[];
    let streak=R&&R.st||0, bst=R&&R.bst||0;
    let probs=R&&R.probs?R.probs.map(x=>({q:x.q,a:x.a})):null; const seenV={};
    if(!T&&!D&&A.edu&&A.edu.on&&!probs){ probs=[]; const used=new Set(); let gg=0; while(probs.length<NP&&gg++<500){ const pr=A.problem(), k=String(pr.a); if(used.has(k))continue; used.add(k); probs.push({q:pr.kind=='math'?pr.q:pr.q.replace('Spell: ',''),a:pr.a}); } while(probs.length<NP)probs.push({q:probs.length+' + 0',a:probs.length}); }
    colsN=NP>10?6:NP>8?5:4; const look=skNow(), PS=(T||D)?ALLP.slice().sort(()=>Math.random()-.5).slice(0,NP):psNow().p;
    const grid = el('div',{display:'grid',gridTemplateColumns:'repeat('+colsN+',1fr)',gap:NP>10?'7px':'10px',padding:'10px 20px 20px',height:'100%',boxSizing:'border-box'}); gridBox.appendChild(grid);
    const flip=(c,v)=>{ if(lock||c.dataset.o||st!='play'||helpEl)return; c.dataset.o=1; face(c,true); A.sfx('flip'); open.push([c,v]);
        if(open.length==2){ moves++; if(!T&&!D)held=null; const [[a,x],[d,y]]=open; open=[];
          if(x==y&&D){ found++; matched.add(+a.dataset.i); matched.add(+d.dataset.i); A.sfx('point'); D.sc[D.turn]++; onPair(a,d,x); if(streak>D.run)D.run=streak; if(found==NP)duelEnd(); }
          else if(x==y&&T){ found++; matched.add(+a.dataset.i); matched.add(+d.dataset.i); A.sfx('point'); onPair(a,d,x); T.pairs++; T.score+=100+25*Math.min(4,streak-1); tRec(); if(found==NP)trailClear(); }
          else if(x==y){found++;if(probs&&api.edu)api.edu(true);matched.add(+a.dataset.i);matched.add(+d.dataset.i);A.sfx('point');
            const sc=Math.max(0,1000-moves*25-Math.floor((now()-t0)/1000)*5); api.score(sc);
            onPair(a,d,x);
            if(found==NP){A.sfx('win');snap=null;const perfect=moves-NP<=6;if(perfect){if(api.stat)api.stat('memPerfect',1,'add');api.perfect&&api.perfect();}endS=Math.floor((now()-t0)/1000);const news=onClear(sc,perfect);st='done';ring();setTimeout(()=>{api.over(sc);if(!dead)endScreen(sc,perfect,news);},500);} }
          else{lock=true;A.sfx('bad');streak=0;if(T){T.left--;if(T.left==1){pop(d,'ONE MISS LEFT','#F6C9BD');A.tone(233,.16,'triangle',.05,.2);}}if(!A.lowFx&&a.animate)[a,d].forEach(k=>k.animate([{transform:'translateX(0)'},{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(0)'}],{duration:240,delay:200}));
            later(()=>{[a,d].forEach(k=>{delete k.dataset.o;face(k,false);});lock=false;if(T&&T.left<=0)trailEnd();if(D){D.turn=1-D.turn;hudShow();turnPop();}},650/A.speed);} }
        hudShow(); };
    const onPair=(a,d,v)=>{ streak++; if(streak>bst)bst=streak; const pl=D?D.turn:null; later(()=>{ done(a,v,pl); done(d,v,pl); },A.lowFx?0:200);
      if(streak>=2){ A.tone(660*Math.pow(1.0595,Math.min(12,streak*2)),.1,'triangle',.05,.12); pop(d,streak+' IN A ROW',C.gold); } else pop(d,'PAIR',PAPER);
      sparks(a,cols[v%10]); sparks(d,cols[v%10]);
      if(!T&&!D){ REC.pr=(REC.pr||0)+1; if(bst>(REC.st||0))REC.st=bst; recSave(); medNews(); } };
    /* the Long Trail: no api.score, api.over, stat or Learning call; its records are tb (best score), tt (most tables), tg (walks) */
    /* 45m: tRec moves the best score as the points come in (it was only written at a cleared table or at the end) and hands out a medal the moment its line is crossed */
    const medPop=(m,crown)=>ban(m,MEDN[m].toUpperCase()+' MEDAL',crown?'New card back: Crown':'Long Trail: '+n3(TMED[m-1])+' points');
    const tRec=()=>{ if(!(T.score>(REC.tb||0)))return; const m0=medT(), c0=crownOpen(); REC.tb=T.score; const m1=medT(); if(m1>m0){ T.med=m1; if(!c0&&crownOpen()){ REC.sk='crown'; T.crown=1; } medPop(m1,!c0&&crownOpen()); } recSave(); medNews(); };
    const tBest=()=>{ const hadB=(REC.tt||0)>=B_NEED; if(T.tn>(REC.tt||0))REC.tt=T.tn; if(!hadB&&REC.tt>=B_NEED){ if(!T.crown)REC.sk='trail'; T.back=1; } tRec(); recSave(); };
    const trailClear=()=>{ A.sfx('win'); T.score+=200; T.tn++; const gain=tnp(T.tn); T.left+=gain; tBest(); st='done'; ring(); hudShow();
      if(!A.lowFx)cards.forEach(([c],i)=>{ if(c.animate)c.animate([{transform:'translateY(0)'},{transform:'translateY(-9px)'},{transform:'translateY(0)'}],{duration:320,delay:120+i*18}); });
      const bn=el('div',{position:'absolute',left:'50%',top:'46%',transform:'translate(-50%,-50%)',background:PAPER,border:'3px solid '+INK,borderRadius:'14px',padding:'9px 18px',textAlign:'center',color:C.forest,zIndex:9,pointerEvents:'none',whiteSpace:'nowrap',boxShadow:'0 4px 0 '+INK}); bn.dataset.gp='mm-banner';
      bn.append(el('div',{fontSize:'19px',fontWeight:700},'TABLE '+T.tn+' CLEARED'),el('div',{fontSize:'13px',fontWeight:500},'+200 points · '+gain+' more misses for the next table')); b.appendChild(bn); later(()=>bn.remove(),1450);
      later(()=>start(null,T),1500); };
    const trailEnd=()=>{ if(st=='done')return; pauseAt=0; st='done'; ring(); const isNew=T.score>T.best0&&T.score>0; tBest(); A.sfx('over'); overT=performance.now()+700; hudShow();
      screen(gave?'WALK ENDED':'END OF THE TRAIL',[(T.tn==1?'1 table':T.tn+' tables')+' cleared · '+(T.pairs==1?'1 pair':T.pairs+' pairs'),'Score '+T.score,'Best on the Long Trail: '+(REC.tb||0),isNew?'New best on the Long Trail':null,T.med?'New medal: '+MEDN[T.med]:null,T.med>=3?null:medLine(),T.back?'New card back: Trail':null,T.crown?'New card back: Crown':null,nightLine(),backLine()],[['Walk again',startTrail],['Memory Match',()=>start()]],'rgba(40,44,70,.93)',medT()); };
    /* Two Players: no api.score, api.over, stat or Learning call; a pair keeps the turn, a miss passes it */
    const turnPop=(first)=>{ if(!D||st!='play')return; b.querySelectorAll('[data-gp=mm-turn]').forEach(x=>x.remove()); const bn=el('div',{position:'absolute',left:'50%',top:'47%',transform:'translate(-50%,-50%)',background:PBG[D.turn],border:'3px solid '+INK,borderRadius:'999px',padding:'6px 16px 6px 12px',color:C.forest,zIndex:9,pointerEvents:'none',whiteSpace:'nowrap',boxShadow:'0 4px 0 '+INK,fontSize:'17px',fontWeight:700,display:'flex',alignItems:'center'}); bn.dataset.gp='mm-turn';
      bn.innerHTML=pico(D.turn,22); bn.appendChild(document.createTextNode('PLAYER '+(D.turn+1)+(first?' STARTS':': YOUR TURN'))); b.appendChild(bn); A.tone(D.turn?520:440,.09,'triangle',.05,.1); later(()=>bn.remove(),first?1100:800); };
    const duelEnd=()=>{ st='done'; ring(); A.sfx('win'); const p1=D.sc[0], p2=D.sc[1], w=p1>p2?0:p2>p1?1:-1, pt=n=>n==1?'1 pair':n+' pairs';
      REC.dg=(REC.dg||0)+1; if(w==0)REC.d1=(REC.d1||0)+1; else if(w==1)REC.d2=(REC.d2||0)+1; else REC.d0=(REC.d0||0)+1; if(Math.max(p1,p2)>(REC.dp||0))REC.dp=Math.max(p1,p2); if(D.run>(REC.dr||0))REC.dr=D.run; sit[w<0?2:w]++; const bigNew=bigOpen()&&(REC.dg||0)==DB_NEED&&REC.db==null; recSave(); medNews(); hudShow();
      if(!A.lowFx)cards.forEach(([c],i)=>{ if(c.animate)c.animate([{transform:'translateY(0)'},{transform:'translateY(-9px)'},{transform:'translateY(0)'}],{duration:320,delay:120+i*22}); });
      later(()=>{ overT=performance.now()+700; screen(w<0?'A TIE':'PLAYER '+(w+1)+' WINS',['Player 1: '+pt(p1)+' · Player 2: '+pt(p2),'Longest turn: '+pt(D.run)+' in a row','Wins on this device: Player 1: '+(REC.d1||0)+' · Player 2: '+(REC.d2||0)+' · ties: '+(REC.d0||0),sit[0]+sit[1]+sit[2]>1?'This visit: Player 1: '+sit[0]+' · Player 2: '+sit[1]+(sit[2]?' · ties: '+sit[2]:''):null,bigNew?'New: the big table of 30 cards (How to play, Two Players)':null,newLine(),nightLine(),backLine()],[['Play again',startDuel],['Memory Match',()=>start()]],'rgba(74,40,64,.94)'); },900); };
    const duelQuit=()=>{ const pt=n=>n==1?'1 pair':n+' pairs'; gave=true; pauseAt=0; st='done'; ring(); overT=performance.now()+700; hudShow(); screen('GAME ENDED',['Player 1: '+pt(D.sc[0])+' · Player 2: '+pt(D.sc[1]),'This game was not finished, so it is not counted.'],[['Play again',startDuel],['Memory Match',()=>start()]],'rgba(74,40,64,.94)'); };
    const onClear=(sc,perfect)=>{ const news=[], k=String(NP), had=SK.filter(s=>!s.ok&&earned(s)).length, hadP=SETS.filter(earned).length;
      REC.g=(REC.g||0)+1; if(perfect)REC.pf=(REC.pf||0)+1;
      if(!(REC.bs[k]>=sc)){ if(REC.bs[k]!=null||sc>0)news.push('New best score'); REC.bs[k]=sc; }
      if(!(REC.bm[k]<=moves)){ REC.bm[k]=moves; } if(!(REC.bt[k]<=endS)){ REC.bt[k]=endS; }
      const now=SK.filter(s=>!s.ok&&earned(s)); if(now.length>had){ const s=now.pop(); REC.sk=s.k; news.push('New card back: '+s.n); }
      const nowP=SETS.filter(earned); if(nowP.length>hadP){ const s=nowP[nowP.length-1]; REC.ps=s.k; news.push('New pictures: '+s.n); }
      if(!A.lowFx)cards.forEach(([c],i)=>{ if(c.animate)c.animate([{transform:'translateY(0)'},{transform:'translateY(-9px)'},{transform:'translateY(0)'}],{duration:320,delay:120+i*22}); });
      recSave(); medNews(); [newLine(),nightLine(),backLine()].forEach(t=>{ if(t)news.push(t); }); return news; };
    const endScreen=(sc,perfect,news)=>{ overT=performance.now()+700; hudShow();
      screen(perfect?'PERFECT MEMORY':'ALL MATCHED',[moves+' moves · score '+sc, (moves-NP==1?'1 miss':(moves-NP)+' misses')+', '+fmtT(endS)+' on the clock', 'Best score on this table: '+(REC.bs[String(NP)]||0)].concat(news),[['Deal again',()=>start()]],perfect?'rgba(70,52,10,.9)':null); };
    deck.forEach((v,idx)=>{ const lab=probs?(()=>{ const t=seenV[v]?'a':'q'; seenV[v]=1; const txt=t=='q'?String(probs[v].q):String(probs[v].a); return {t:txt,fs:txt.length>6?'16px':txt.length>3?'21px':'30px'}; })():null;
      const c = el('div',{position:'relative',cursor:'pointer',perspective:'700px',borderRadius:'12px'}); c.dataset.gp='mm-card';
      const inn=el('div',{position:'absolute',inset:0,transformStyle:'preserve-3d'}), fs={position:'absolute',inset:0,borderRadius:'12px',border:'3px solid '+INK,boxSizing:'border-box',display:'flex',alignItems:'center',justifyContent:'center',backfaceVisibility:'hidden',webkitBackfaceVisibility:'hidden',overflow:'hidden'};
      const bk=el('div',Object.assign({},fs,{background:look.bg,boxShadow:'inset 0 0 0 3px rgba(255,255,255,.22)'})); bk.innerHTML='<div style="width:52%;max-width:58px">'+backArt(look)+'</div>';
      const fr=el('div',Object.assign({},fs,{background:PAPER,transform:'rotateY(180deg)',color:C.forest,fontSize:lab?lab.fs:'16px',fontWeight:700,textAlign:'center',lineHeight:1.1,padding:'2px'}));
      if(lab)fr.textContent=lab.t; else { fr.innerHTML='<div style="width:62%;max-width:70px">'+svg(PS[v][1])+'</div>'; fr.title=PS[v][0]; }
      const tk=el('div',{position:'absolute',right:'5px',top:'5px',width:'18px',height:'18px',display:'none'}); tk.innerHTML=svg(tick,3); fr.appendChild(tk);
      inn.append(bk,fr); c.appendChild(inn); c._in=inn; c._f=fr; c._tk=tk;
      c.dataset.i=idx; if(matched.has(idx)){ c.dataset.o=1; face(c,true); done(c,v); inn.style.transition='none'; }
      c.onclick=()=>{ kb=false; cur=idx; ring(); flip(c,v); };
      grid.appendChild(c); cards.push([c,v]); });
    found=matched.size/2;
    if(!R&&A.U('peek')){ lock=true; peeking=true; cards.forEach(([c])=>face(c,true)); later(()=>{ cards.forEach(([c])=>{ if(!c.dataset.o)face(c,false); }); lock=false; peeking=false; }, 600*A.U('peek')); }
    snap=()=>(T||D)?held:(found<NP&&moves>0?{NP,deck:deck.slice(),probs,matched:[...matched],moves,el:Math.floor((now()-t0)/1000),st:streak,bst}:held);
    G={NP,deck,T:T||null,D:D||null,end:()=>{ if(T){ gave=true; trailEnd(); } else if(D)duelQuit(); },shift:ms=>{ t0+=ms; },found:()=>found,moves:()=>moves,misses:()=>moves-found,secs:()=>endS!=null?endS:Math.max(0,Math.floor((now()-t0)/1000)),lock:()=>lock,open:()=>open.length,streak:()=>streak,flip:i=>flip(cards[i][0],cards[i][1])};
    st='play'; cur=Math.min(cur,cards.length-1); ring(); hudShow();
    if(!T&&!D)api.score(0); hints.reset();
    if(D){ if(peeking)later(()=>turnPop(true),600*A.U('peek')+60); else turnPop(true); }
  };
  const startDuel=()=>{ if(!duelOk()){ openHelp(2); return; } const f=duelFirst; duelFirst=1-duelFirst; start(null,null,{turn:f,first:f,sc:[0,0],run:0,np:bigNow()?D_BIG:D_NP}); };
  const startTrail=()=>{ if(!trailOk()){ openHelp(1); return; } REC.tg=(REC.tg||0)+1; recSave(); start(null,{tn:0,left:T_START,score:0,pairs:0,best0:REC.tb||0}); };
  /* pause: the clock stops and the table is hidden, so a pause is never a free look */
  const unpause=()=>{ if(st!='pause')return; arm=0; if(G)G.shift(Date.now()-pauseAt); pauseAt=0; unscreen(); st='play'; ring(); hudShow(); };
  const pause=()=>{ if(st!='play'||peeking||!G||helpEl||dead)return; pauseAt=Date.now(); st='pause'; arm=0; ring(); overT=performance.now()+350;
    screen('PAUSED',[(trail||duel)?'The table is hidden.':'The clock has stopped and the table is hidden.',TOUCH?'Tap Go on when you are ready.':'Click Go on, or press Space or B.'+(trail?' G ends the walk.':duel?' G ends the game.':'')],(trail||duel)?[['Go on',unpause],[trail?'End the walk':'End the game',giveUp]]:[['Go on',unpause]],'#0E4A38'); if(trail||duel){ const gbn=ov.querySelectorAll('button')[1]; if(gbn)gbn.dataset.gp='mm-give'; } };
  const onBlur=()=>pause(), onVis=()=>{ if(document.hidden)pause(); };
  window.addEventListener('blur',onBlur); document.addEventListener('visibilitychange',onVis);
  api.snap&&api.snap(()=>snap&&snap());
  const hints=A.hinter(api,()=>{ if(st!='play'||duel)return false; const un=cards.filter(([c])=>!c.dataset.o); if(!un.length)return false; const v=un[Math.random()*un.length|0][1]; un.filter(x=>x[1]==v).forEach(([c])=>A.pulse(c,C.gold,1300)); });
  /* the How to play card: only on the start, saved-game and end screens */
  const closeHelp=()=>{ if(helpEl){ helpEl.remove(); helpEl=null; } };
  const openHelp=(tab,foc)=>{ if(helpEl||st=='play')return;
    helpEl=el('div',{position:'absolute',inset:0,background:'rgba(1,40,30,.6)',zIndex:30,display:'flex',alignItems:'center',justifyContent:'center',borderRadius:'12px',fontFamily:A.font}); helpEl.dataset.gp='card'; helpEl.onclick=closeHelp; helpT=performance.now();
    const card=el('div',{background:PAPER,border:'3px solid '+INK,borderRadius:'16px',padding:'8px 13px',width:'456px',maxHeight:'478px',overflowY:'auto',color:C.forest,boxSizing:'border-box',textAlign:'left'}); card.onclick=e=>e.stopPropagation();
    const line=(h,t)=>{ const d=el('div',{fontSize:'12px',lineHeight:1.25,margin:'0 0 3px'}); d.append(el('b',{},h+' '),document.createTextNode(t)); card.appendChild(d); };
    const fill=(tab)=>{ card.innerHTML=''; const tr=el('div',{display:'flex',gap:'6px',margin:'0 0 4px'});
      ['How to play','Long Trail','Two Players','Medals'].forEach((t,i)=>{ const x=el('button',{fontFamily:A.font,fontSize:'14px',fontWeight:700,padding:'2px 12px',borderRadius:'999px',border:'2px solid '+INK,background:i==tab?C.forest:PAPER,color:i==tab?PAPER:C.forest,cursor:'pointer'},t); x.dataset.tab=i; x.dataset.on=i==tab?1:0; x.onclick=e=>{ e.stopPropagation(); const kbd=performance.now()-kbT<1500; kbT=0; x.blur(); if(i!=tab){ A.sfx('blip'); fill(i); } if(kbd){ const n=card.querySelector('[data-tab="'+i+'"]'); if(n)n.focus(); } }; tr.appendChild(x); }); card.appendChild(tr);
      if(tab==3){ const hd=el('div',{fontSize:'12.5px',lineHeight:1.3,margin:'0 0 3px'}); hd.append(el('b',{},'Medals. '),document.createTextNode('Each has a bronze, a silver and a gold step. Old records count.')); if(!recBad)card.appendChild(hd);
        if(recBad){ const w=el('div',{fontSize:'12px',fontWeight:700,margin:'0 0 5px',color:'#8A2E22'},'Medals. The records on this device could not be read, so no medals are shown. Nothing was changed.'); w.dataset.gp='mm-mbad'; card.appendChild(w); }
        const box=el('div',{display:'flex',flexDirection:'column',gap:'3px',margin:'0 0 5px'}); box.dataset.gp='mm-meds';
        MDS.forEach(e=>{ const m=mdOf(e), v=recBad?0:mdVal(e), r=el('div',{display:'flex',alignItems:'center',gap:'7px',background:m?'#FFF6D6':'transparent',border:'2px '+(m?'solid ':'dashed ')+INK,borderRadius:'10px',padding:'2px 7px'}); r.dataset.md=e.k; r.dataset.m=m; r.dataset.v=v;
          const i=el('span',{width:'28px',height:'28px',display:'block',flex:'none'}); i.innerHTML=svg(medal(m),3);
          const tx=el('div',{flex:'1',minWidth:0}); tx.append(el('div',{fontSize:'12.5px',fontWeight:700,lineHeight:1.15},e.n+(m?' · '+MEDN[m]:'')),el('div',{fontSize:'10.5px',fontWeight:500,lineHeight:1.15},e.lab+': '+n3(v)));
          const ch=el('div',{display:'flex',gap:'3px',flex:'none'}); [1,2,3].forEach(t=>{ const got=m>=t, c=el('div',{fontSize:'10px',fontWeight:700,border:'1.5px '+(got?'solid ':'dashed ')+INK,borderRadius:'999px',padding:'1px 6px',background:got?MEDC[t]:'transparent',opacity:got?1:.7,minWidth:'30px',textAlign:'center'},n3(e.lim[t-1])); c.dataset.tier=t; c.dataset.got=got?1:0; ch.appendChild(c); });
          r.append(i,tx,ch); box.appendChild(r); }); card.appendChild(box);
        const p=mPts(), op=nightOpen(), on=nightNow();
        const pl=el('div',{fontSize:'12px',fontWeight:700,margin:'0 0 5px',textAlign:'center'},'Medal points: '+p+' of 18 (bronze 1, silver 2, gold 3)'); pl.dataset.gp='mm-mpts'; pl.dataset.pts=p; pl.dataset.back=medalOpen()?1:0; { const x=el('div',{fontSize:'10.5px',fontWeight:500,lineHeight:1.1},medalOpen()?'The Medal card back is open: pick it on the How to play page.':M_NEED+' medal points open the Medal card back.'); x.dataset.gp='mm-mback'; if(!recBad)pl.appendChild(x); } card.appendChild(pl);
        const sw=el('button',{display:'flex',alignItems:'center',gap:'9px',width:'100%',boxSizing:'border-box',fontFamily:A.font,textAlign:'left',padding:'4px 9px',borderRadius:'10px',border:(on?'3px solid '+C.gold:'2px solid '+INK),background:on?'#FFF6D6':PAPER,color:C.forest,cursor:op?'pointer':'default',opacity:op?1:.6,margin:'0 0 5px'}); sw.dataset.gp='mm-night'; sw.dataset.open=op?1:0; sw.dataset.on=on?1:0; sw.dataset.ok=op?1:0;
        const sp=el('span',{display:'block',flex:'none'}); sp.dataset.gp='mm-npic'; sp.innerHTML=nightPic(1); const st2=el('div',{}); st2.append(el('div',{fontSize:'13px',fontWeight:700},'The Night Table'),el('div',{fontSize:'11px',fontWeight:500,lineHeight:1.2},op?(on?'On. Press to go back to the green table.':'Off. Press to play on a starry table.'):'Opens at '+N_NEED+' medal points (you have '+p+'). Looks only.')); sw.append(sp,st2);
        sw.onclick=e=>{ e.stopPropagation(); const kbd=performance.now()-kbT<1500; kbT=0; sw.blur(); if(!op)return; REC.nt=on?0:1; recSave(); feltPaint(); A.sfx('blip'); fill(3); if(kbd){ const n=card.querySelector('[data-gp=mm-night]'); if(n)n.focus(); } }; card.appendChild(sw);
        const gl=el('div',{fontSize:'11.5px',lineHeight:1.25,margin:'0 0 6px'}); gl.dataset.gp='mm-give-line'; gl.append(el('b',{},'Pause. '),document.createTextNode('A paused Long Trail walk or Two Players game can be ended from the pause screen'+(TOUCH?'.':' (or with G).')+(recBad?'':' It asks twice.')+' An ended walk keeps its points; an ended game is not counted.')); card.appendChild(gl);
        const gb=A.ui.btn('Got it',closeHelp); gb.style.padding='6px 20px'; gb.style.fontSize='14px'; gb.style.display='block'; gb.style.margin='0 auto'; gb.dataset.gp='gotit'; card.appendChild(gb); return; }
      if(tab==2){ const big=(h,t)=>{ const d=el('div',{fontSize:'13px',lineHeight:1.3,margin:'0 0 6px'}); d.append(el('b',{},h+' '),document.createTextNode(t)); card.appendChild(d); };
        big('Two Players.','Two of you share one table of '+(D_NP*2)+' cards, with no clock. The pictures are mixed from all three sets.');
        { const zr=el('div',{display:'flex',gap:'6px',alignItems:'center',justifyContent:'center',margin:'0 0 6px',fontSize:'12px',fontWeight:700}); zr.dataset.gp='mm-dsize'; zr.appendChild(el('b',{fontSize:'13px',margin:'0 2px 0 0'},'Table.')); const bo=bigOpen(), bn=bigNow();
          [[0,(D_NP*2)+' cards'],[1,bo?(D_BIG*2)+' cards: the big table':'Big table: after '+DB_NEED+' games']].forEach(([v,t])=>{ const ok=!v||bo, on=(v==1)==bn; const x=el('button',{fontFamily:A.font,fontSize:'11.5px',fontWeight:700,padding:'2px 10px',borderRadius:'999px',border:(on?'3px solid '+C.gold:'2px solid '+INK),background:on?'#FFF6D6':PAPER,color:C.forest,cursor:ok?'pointer':'default',opacity:ok?1:.6},t+(on&&bo?' · on':'')); x.dataset.big=v; x.dataset.ok=ok?1:0; x.dataset.on=on?1:0;
            x.onclick=e=>{ e.stopPropagation(); const kbd=performance.now()-kbT<1500; kbT=0; x.blur(); if(!ok||recBad)return; if((REC.db==1)!=(v==1)){ REC.db=v; recSave(); } A.sfx('blip'); fill(2); if(kbd){ const n=card.querySelector('[data-big="'+v+'"]'); if(n)n.focus(); } }; zr.appendChild(x); }); card.appendChild(zr); }
        const pic=el('div',{display:'flex',gap:'12px',alignItems:'center',justifyContent:'center',margin:'6px 0 8px',fontSize:'12px',fontWeight:700}); pic.dataset.gp='mm-duelpic';
        const who=pl=>{ const d=el('div',{display:'flex',alignItems:'center',gap:'5px',background:PBG[pl],border:'2px solid '+INK,borderRadius:'999px',padding:'3px 10px 3px 6px'}); const i=el('span',{width:'24px',height:'24px',display:'block'}); i.innerHTML=svg(PB[pl],3.2); d.append(i,document.createTextNode('Player '+(pl+1))); return d; };
        const mini=el('div',{width:'132px',height:'46px',flex:'none'}); mini.innerHTML='<svg viewBox="0 0 132 46" width="132" height="46" fill="none" stroke="'+INK+'" stroke-width="2.4" stroke-linejoin="round" style="display:block"><rect x="1.5" y="1.5" width="129" height="43" rx="7" fill="#17604A"/>'+[0,1,2,3,4].map(i=>'<rect x="'+(8+i*24)+'" y="8" width="20" height="30" rx="4" fill="'+(i==0||i==3?PBG[0]:i==1?PBG[1]:'#2F8F5F')+'"/>'+(i==0||i==3?'<circle cx="'+(18+i*24)+'" cy="23" r="5" fill="'+PC[0]+'"/>':i==1?'<circle cx="'+(18+i*24)+'" cy="23" r="5" fill="'+PC[1]+'"/>':'')).join('')+'</svg>';
        pic.append(who(0),mini,who(1)); card.appendChild(pic);
        big('Turns.','Flip two cards. A pair is yours: it gets your mark and you go again. Two different cards turn back, and then it is the other player who flips.');
        big('Winning.','The player with more pairs wins. '+D_NP+' pairs can end in a tie; the big table has '+D_BIG+', so someone always wins. The player who went second starts the next game.');
        big('On its own.','Two Players pays no tickets, asks no Learning questions, is not saved when you leave and never changes your Memory Match records. The Hint button rests.');
        const dr=el('div',{fontSize:'12.5px',margin:'0 0 8px',lineHeight:1.3},'On this device: games '+(REC.dg||0)+' · Player 1 won '+(REC.d1||0)+' · Player 2 won '+(REC.d2||0)+' · ties '+(REC.d0||0)+' · most pairs in a game '+(REC.dp||0)+' · longest turn '+(REC.dr||0)); dr.dataset.gp='mm-drec'; card.appendChild(dr);
        const row=el('div',{display:'flex',gap:'8px',justifyContent:'center',alignItems:'center'});
        if(!duelOk()){ const lk=el('div',{fontSize:'13px',fontWeight:700,display:'flex',gap:'6px',alignItems:'center',margin:'0 0 8px',justifyContent:'center'}); lk.dataset.gp='mm-dlock'; const i=el('span',{width:'18px',height:'18px',display:'block'}); i.innerHTML=svg(padlock,3.2); lk.append(i,document.createTextNode('Opens when you have cleared '+D_NEED+' tables of Memory Match (you have '+(REC.g||0)+').')); card.appendChild(lk); }
        else if(st!='saved'&&st!='pause'){ const go=A.ui.btn('Start Two Players',()=>{ closeHelp(); startDuel(); }); go.style.padding='6px 16px'; go.style.fontSize='14px'; go.dataset.gp='mm-duelgo'; row.appendChild(go); }
        const gb=A.ui.btn('Got it',closeHelp); gb.style.padding='6px 20px'; gb.style.fontSize='14px'; gb.dataset.gp='gotit'; if(row.children.length){ gb.style.background='transparent'; gb.style.color=C.forest; gb.style.boxShadow='inset 0 0 0 2px '+C.forest; } row.appendChild(gb); card.appendChild(row); return; }
      if(tab==1){ const big=(h,t)=>{ const d=el('div',{fontSize:'13px',lineHeight:1.3,margin:'0 0 6px'}); d.append(el('b',{},h+' '),document.createTextNode(t)); card.appendChild(d); };
        const pic=el('div',{display:'flex',gap:'10px',alignItems:'flex-end',justifyContent:'center',margin:'6px 0 8px'}); pic.dataset.gp='mm-trailpic';
        [[4,3],[4,4],[5,4],[6,4],[6,5]].forEach(([cx,cy],i)=>{ let g='<rect x="1.5" y="1.5" width="'+(cx*9+5)+'" height="'+(cy*11+5)+'" rx="4" fill="#17604A"/>'; for(let y=0;y<cy;y++)for(let x=0;x<cx;x++)g+='<rect x="'+(5+x*9)+'" y="'+(5+y*11)+'" width="7" height="9" rx="1.5" fill="'+((x+y+i)%5==0?'#F1E3A0':'#57B37F')+'" stroke-width="1.2"/>';
          const d=el('div',{textAlign:'center',fontSize:'10px',fontWeight:700}); d.innerHTML='<svg viewBox="0 0 '+(cx*9+8)+' '+(cy*11+8)+'" width="'+(cx*9+8)+'" height="'+(cy*11+8)+'" fill="none" stroke="'+INK+'" stroke-width="2.2" stroke-linejoin="round" style="display:block;margin:0 auto 2px">'+g+'</svg>'; d.appendChild(document.createTextNode(cx*cy+' cards')); pic.appendChild(d); });
        big('The Long Trail.','Table after table, with no clock. The tables grow: 12, 16, 20, 24, then 30 cards. The pictures are mixed from all three sets.'); card.appendChild(pic);
        big('Misses.','You start with '+T_START+' misses to spend. Every cleared table gives you more for the next one: 8, 10, 12, then 15. The walk ends when the last miss is spent.');
        big('Score.','A pair is 100 points, plus 25 for each pair in a row before it (100 more at most). A cleared table is 200 points.');
        big('On its own.','The Long Trail keeps its own best score, and that score earns the medals; gold opens the Crown card back. It pays no tickets, asks no Learning questions, is not saved when you leave and never changes your Memory Match records.');
        { const mr=el('div',{display:'flex',gap:'6px',alignItems:'center',justifyContent:'center',margin:'0 0 6px',fontSize:'11.5px',fontWeight:700}); mr.dataset.gp='mm-tmed'; mr.dataset.medal=medT(); mr.appendChild(el('b',{fontSize:'13px',margin:'0 4px 0 0'},'Medals.'));
          [1,2,3].forEach(t=>{ const got=medT()>=t, d=el('div',{display:'flex',alignItems:'center',gap:'3px',background:got?'#FFF6D6':'transparent',border:'2px '+(got?'solid ':'dashed ')+INK,borderRadius:'999px',padding:'1px 9px 1px 4px',opacity:got?1:.7}); d.dataset.tier=t; d.dataset.got=got?1:0; const i=el('span',{width:'22px',height:'22px',display:'block'}); i.innerHTML=svg(medal(got?t:0),3.2); d.append(i,document.createTextNode(MEDN[t]+' '+n3(TMED[t-1]))); mr.appendChild(d); }); card.appendChild(mr); }
        const tr2=el('div',{fontSize:'12.5px',margin:'0 0 8px'},'On this device: best score '+(REC.tb||0)+' · most tables cleared '+(REC.tt||0)+' · walks '+(REC.tg||0)); tr2.dataset.gp='mm-trec'; card.appendChild(tr2);
        const row=el('div',{display:'flex',gap:'8px',justifyContent:'center',alignItems:'center'});
        if(!trailOk()){ const lk=el('div',{fontSize:'13px',fontWeight:700,display:'flex',gap:'6px',alignItems:'center',margin:'0 0 8px',justifyContent:'center'}); lk.dataset.gp='mm-tlock'; const i=el('span',{width:'18px',height:'18px',display:'block'}); i.innerHTML=svg(padlock,3.2); lk.append(i,document.createTextNode('Opens when you have cleared '+T_NEED+' tables of Memory Match (you have '+(REC.g||0)+').')); card.appendChild(lk); }
        else if(st!='saved'&&st!='pause'){ const go=A.ui.btn('Start the Long Trail',()=>{ closeHelp(); startTrail(); }); go.style.padding='6px 16px'; go.style.fontSize='14px'; go.dataset.gp='mm-trailgo'; row.appendChild(go); }
        const gb=A.ui.btn('Got it',closeHelp); gb.style.padding='6px 20px'; gb.style.fontSize='14px'; gb.dataset.gp='gotit'; if(row.children.length){ gb.style.background='transparent'; gb.style.color=C.forest; gb.style.boxShadow='inset 0 0 0 2px '+C.forest; } row.appendChild(gb); card.appendChild(row); return; }
    line('Flip.',(TOUCH?'Tap a card to turn it over, then tap a second one.':'Click a card, then a second one. Keys: arrows or W A S D move, Space or Enter flips, H opens or closes this card, Tab walks it.'));
    line('Pair.','Two cards with the same picture stay open and get a tick. Two different cards turn back, so remember where they were.');
    line('Score.','You start from 1,000. Two flips cost 25, and every second costs 5.');
    line('Perfect.','6 misses or fewer. The Hint button above the game lights up one pair.');
    line('Pause.','The round button'+(TOUCH?' at the top right':' (or B)')+' stops the clock and hides the table.');
    line('Learning.','With Learning on, pair each question card with its answer.');
    const ph=el('div',{fontSize:'12px',margin:'3px 0 0',display:'flex',gap:'6px',alignItems:'center'}); ph.appendChild(el('b',{},'Pictures.')); card.appendChild(ph);
    const pr=el('div',{display:'flex',gap:'3px',margin:'3px 0 4px',justifyContent:'space-between'}); pr.dataset.gp='mm-pics'; card.appendChild(pr);
    const paintP=()=>{ while(ph.children.length>1)ph.lastChild.remove(); SETS.forEach(s=>{ const ok=earned(s), on=psNow().k==s.k; const x=el('button',{fontFamily:A.font,fontSize:'10.5px',fontWeight:700,padding:'1px 9px',borderRadius:'999px',border:(on?'2px solid '+C.gold:'2px solid '+INK),background:on?'#FFF6D6':PAPER,color:C.forest,cursor:ok?'pointer':'default',opacity:ok?1:.55},s.n+(ok?(on?': in use':''):': clear '+s.need+' tables')); x.dataset.ps=s.k; x.dataset.ok=ok?1:0; x.onclick=e=>{ e.stopPropagation(); const kbd=performance.now()-kbT<1500; kbT=0; x.blur(); if(!ok)return; REC.ps=s.k; recSave(); A.sfx('blip'); paintP(); if(kbd){ const n=ph.querySelector('[data-ps="'+s.k+'"]'); if(n)n.focus(); } }; ph.appendChild(x); });
      pr.innerHTML=''; psNow().p.forEach(([n,g])=>{ const d=el('div',{width:'39px',textAlign:'center',fontSize:'7.5px',fontWeight:700}); d.innerHTML='<div style="width:30px;height:30px;margin:0 auto 1px">'+svg(g)+'</div>'; d.appendChild(document.createTextNode(n)); pr.appendChild(d); }); };
    paintP();
    const r1=el('div',{fontSize:'11.5px',lineHeight:1.1,margin:'0 0 3px'},'On this device: tables cleared '+(REC.g||0)+' · perfect games '+(REC.pf||0)+' · pairs found '+(REC.pr||0)+' · best row '+(REC.st||0)); r1.dataset.gp='mm-rec'; card.appendChild(r1);
    const tb=el('div',{display:'grid',gridTemplateColumns:'1.3fr 1fr 1fr 1fr',gap:'1px 6px',fontSize:'11.5px',margin:'0 0 4px'}); ['Table','Best score','Fewest moves','Fastest'].forEach(t=>tb.appendChild(el('b',{},t)));
    [[6,'12 cards (Easy)'],[8,'16 cards (Normal)'],[10,'20 cards (Hard)']].forEach(([n,t])=>{ const k=String(n); const cell=(v,key)=>{ const d=el('div',{},v); d.dataset.rec=key+n; tb.appendChild(d); }; tb.appendChild(el('div',{},t)); cell(REC.bs[k]!=null?String(REC.bs[k]):'none yet','bs'); cell(REC.bm[k]!=null?String(REC.bm[k]):'none yet','bm'); cell(REC.bt[k]!=null?fmtT(REC.bt[k]):'none yet','bt'); }); card.appendChild(tb);
    card.appendChild(el('div',{fontSize:'13px',fontWeight:700,margin:'0 0 2px'},'Card backs (earned by playing)'));
    const sr=el('div',{display:'flex',gap:'5px',margin:'0 0 4px'});
    const paint=()=>{ sr.innerHTML=''; SK.forEach(s=>{ const ok=earned(s), on=skNow().k==s.k; const x=el('button',{flex:'1',fontFamily:A.font,fontSize:'10.5px',fontWeight:700,padding:'4px 2px',borderRadius:'10px',border:(on?'3px solid '+C.gold:'2px solid '+INK),background:on?'#FFF6D6':PAPER,color:C.forest,cursor:ok?'pointer':'default',opacity:ok?1:.55});
        x.innerHTML='<div style="width:26px;height:31px;margin:0 auto 1px;border-radius:6px;border:2px solid '+INK+';background:'+s.bg+';display:flex;align-items:center;justify-content:center;box-sizing:border-box"><div style="width:20px">'+svg(s.art,3.4)+'</div></div>';
        x.appendChild(document.createTextNode(s.n)); x.appendChild(el('div',{fontSize:'9.5px',fontWeight:500},ok?(on?'In use':'Use this'):(s.why||'Clear '+s.need+' tables'))); x.dataset.sk=s.k; x.dataset.ok=ok?1:0; x.onclick=e=>{ e.stopPropagation(); const kbd=performance.now()-kbT<1500; kbT=0; x.blur(); if(!ok)return; REC.sk=s.k; recSave(); A.sfx('blip'); paint(); if(kbd){ const n=sr.querySelector('[data-sk="'+s.k+'"]'); if(n)n.focus(); } }; sr.appendChild(x); }); };
    paint(); card.appendChild(sr);
    const gb=A.ui.btn('Got it',closeHelp); gb.style.padding='6px 20px'; gb.style.fontSize='14px'; gb.style.display='block'; gb.style.margin='0 auto'; gb.dataset.gp='gotit'; card.appendChild(gb); };
    fill(tab==1?1:tab==2?2:tab==3?3:0);
    helpEl.appendChild(card); { const fs=document.createElement('style'); fs.textContent='[data-gp=card] button:focus-visible{outline:3px solid #C8503C;outline-offset:2px}'; helpEl.appendChild(fs); } wrap.appendChild(helpEl); if(foc){ card.tabIndex=-1; card.style.outline='none'; card.focus(); } };
  const MOVE={arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0],arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1]};
  const kd=e=>{ if(e.ctrlKey||e.metaKey||e.altKey)return; const tg=e.target&&e.target.tagName; if(tg=='INPUT'||tg=='TEXTAREA'||tg=='SELECT')return;
    const k=String(e.key).toLowerCase(), go=(k==' '||k=='enter');
    if(helpEl&&k=='tab'){ e.preventDefault(); e.stopPropagation(); const L=[...helpEl.querySelectorAll('button')].filter(x=>x.dataset.ok!='0'); if(!L.length)return; let i=L.indexOf(document.activeElement); i=i<0?(e.shiftKey?L.length-1:0):(i+(e.shiftKey?-1:1)+L.length)%L.length; L[i].focus(); return; }
    if(helpEl&&k=='h'){ e.preventDefault(); e.stopPropagation(); if(!e.repeat&&performance.now()-helpT>350)closeHelp(); return; }
    if(helpEl){ if(go&&tg=='BUTTON'&&helpEl.contains(e.target)){ e.stopPropagation(); kbT=performance.now(); return; } if(k=='escape'||go){ e.preventDefault(); e.stopPropagation(); if(!e.repeat)closeHelp(); } else if(MOVE[k]||k=='h'){ e.preventDefault(); e.stopPropagation(); } return; }
    if(st!='play'&&k=='h'){ e.preventDefault(); if(e.repeat||performance.now()<overT)return; if(document.activeElement&&document.activeElement.blur)document.activeElement.blur(); openHelp(trail?1:duel?2:0,true); return; }
    if(st=='pause'&&k=='g'&&(trail||duel)){ e.preventDefault(); if(!e.repeat)giveUp(); return; }
    /* 49x: B pauses and goes on (not an arcade-wide key; the 0.35 s guard holds) */
    if(k=='b'&&(st=='play'||st=='pause')){ e.preventDefault(); if(e.repeat)return; if(st=='play')pause(); else if(performance.now()>=overT)unpause(); return; }
    if(tg=='BUTTON'&&go)return;
    if(st!='play'){ if(go){ e.preventDefault(); if(e.repeat||performance.now()<overT)return; if(ovGo)ovGo(); } return; }
    if(MOVE[k]){ e.preventDefault(); const n=cards.length, rows=Math.ceil(n/colsN); let x=cur%colsN, y=Math.floor(cur/colsN); x=(x+MOVE[k][0]+colsN)%colsN; y=(y+MOVE[k][1]+rows)%rows; const i=y*colsN+x; if(i<n)cur=i; kb=true; ring(); return; }
    if(go){ e.preventDefault(); if(e.repeat)return; kb=true; ring(); if(G)G.flip(cur); } };
  window.addEventListener('keydown',kd,true);
  hudShow();
  const first=()=>screen('MEMORY MATCH',['Flip two cards.','Find every pair in as few moves as you can.',TOUCH?'Tap a card to flip it.':'Click a card, or use the arrow keys and Space.'],[['Deal cards',()=>start()]]);
  const isInt=v=>typeof v=='number'&&v==Math.floor(v);
  const chk=o=>{ try{ if(!o||typeof o!='object'||!Array.isArray(o.deck)||!Array.isArray(o.matched))return false; const n=o.NP; if(!(isInt(n)&&n>0&&n<=PICS.length)||o.deck.length!=n*2)return false;
      const cnt={}; for(const v of o.deck){ if(!(isInt(v)&&v>=0&&v<n))return false; cnt[v]=(cnt[v]||0)+1; } for(let v=0;v<n;v++)if(cnt[v]!=2)return false;
      const ms=new Set(), mc={}; for(const i of o.matched){ if(!(isInt(i)&&i>=0&&i<o.deck.length)||ms.has(i))return false; ms.add(i); mc[o.deck[i]]=(mc[o.deck[i]]||0)+1; } for(const k in mc)if(mc[k]!=2)return false;
      if(ms.size>=n*2)return false; if(!(isInt(o.moves)&&o.moves>=ms.size/2&&o.moves<1e5))return false; if(!(typeof o.el=='number'&&o.el>=0&&o.el<1e7))return false;
      if(o.probs!=null&&!(Array.isArray(o.probs)&&o.probs.length>=n&&o.probs.every(x=>x&&typeof x=='object'&&x.q!=null&&x.a!=null)))return false;
      return true; }catch(e){ return false; } };
  const RS=api.resume, okR=chk(RS); if(RS!=null)held=RS; snap=()=>held;
  if(RS!=null&&!okR){ try{ console.warn('Memory Match: the saved game could not be read, it was left alone'); }catch(e){} }
  if(okR){ st='saved'; /* a loaded game stays saved until it is resumed or a new deal has a move in it */
    screen('WELCOME BACK',[(RS.matched.length/2)+' of '+RS.NP+' pairs found · '+RS.moves+' moves','Your saved table is waiting.'],[['Resume',()=>start(RS)],['New deal',()=>start()]]); }
  else first();
  A._dbg=A._dbg||{}; A._dbg.memory={gp:()=>({st,NP:G&&G.NP,deck:G&&G.deck.slice(),moves:G?G.moves():0,found:G?G.found():0,misses:G?G.misses():0,secs:G?G.secs():0,streak:G?G.streak():0,lock:G?G.lock():false,open:G?G.open():0,cur,kb,help:!!helpEl,screen:!!ov,held:held!=null,paused:!!pauseAt,trail:trail?Object.assign({},trail):null,trailOk:trailOk(),duel:duel?{turn:duel.turn,first:duel.first,sc:duel.sc.slice(),run:duel.run,np:duel.np}:null,arm:performance.now()<arm,M_NEED,medalOpen:medalOpen(),backNew,DB_NEED,bigOpen:bigOpen(),bigNow:bigNow(),sit:sit.slice(),cols:colsN,duelOk:duelOk(),peeking,rec:JSON.parse(JSON.stringify(REC)),look:skNow().k,pics:psNow().k,recBad,TMED:TMED.slice(),medT:medT(),crown:crownOpen(),medLine:medLine(),MDS:MDS.map(e=>({k:e.k,n:e.n,lim:e.lim.slice(),old:e.old?1:0})),md:MDS.reduce((o,e)=>{ o[e.k]=mdOf(e); return o; },{}),md0:Object.assign({},md0),mpts:mPts(),N_NEED,nightOpen:nightOpen(),nightOn,newMd:Object.assign({},newMd),nightNew,gave,canGive:canGive(),banQ:banQ.length,foc:(a=>a&&helpEl&&helpEl.contains(a)?(a.dataset.tab!=null?'tab'+a.dataset.tab:a.dataset.sk?'sk-'+a.dataset.sk:a.dataset.ps?'ps-'+a.dataset.ps:a.dataset.gp||a.tagName):null)(document.activeElement)}),
    help:openHelp, snap:()=>snap&&snap(), pause, unpause, trailGo:startTrail, duelGo:startDuel, give:giveUp, flip:i=>G&&G.flip(i), set:o=>{ if(o.quiet)mdFill(); if(o.arm!=null){ arm=o.arm?performance.now()+o.arm:0; givePaint(); } if(o.overT!=null)overT=performance.now()+o.overT; if(o.g!=null){ REC.g=Math.max(REC.g||0,o.g); } if(o.left!=null&&trail)trail.left=o.left; if(o.tt!=null)REC.tt=Math.max(REC.tt||0,o.tt); if(o.tscore!=null&&trail)trail.score=o.tscore; }, art:{medal,nightPic}};
  return ()=>{ dead=true; tos.forEach(clearTimeout); clearInterval(iv); window.removeEventListener('keydown',kd,true); window.removeEventListener('blur',onBlur); document.removeEventListener('visibilitychange',onVis); if(A._dbg)delete A._dbg.memory; };
}});

A.register('2048', { mount(host, api){
  const b = board(host, C.sand); const shades={2:'#EDE9D8',4:'#e4f7a8',8:C.lime,16:'#9fe07a',32:C.green,64:'#028a4e',128:C.forest,256:C.sky,512:C.blue,1024:C.pink,2048:C.gold};
  let G, score, over=false;
  const grid = el('div',{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'10px',padding:'16px',height:'100%'}); b.appendChild(grid);
  const cells=[...Array(16)].map(()=>{const c=el('div',{borderRadius:'10px',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:'36px'});grid.appendChild(c);return c;});
  const add=()=>{const e=[];G.forEach((v,i)=>!v&&e.push(i));if(e.length)G[e[Math.random()*e.length|0]]=Math.random()<.9?2:4;};
  const paint=()=>G.forEach((v,i)=>{const c=cells[i];c.textContent=v||'';c.style.background=v?(shades[v]||C.magenta||'#AB2372'):'rgba(255,255,255,.35)';c.style.color=v>=32?'#fff':C.forest;c.style.fontSize=v>=1024?'28px':'36px';});
  const reset=()=>{G=Array(16).fill(0);score=0;over=false;add();add();paint();api.score(0);};
  const slide=row=>{let a=row.filter(v=>v);for(let i=0;i<a.length-1;i++)if(a[i]==a[i+1]){a[i]*=2;score+=a[i];a.splice(i+1,1);}while(a.length<4)a.push(0);return a;};
  const move=d=>{ if(over)return; const old=G.join();
    for(let k=0;k<4;k++){ let idx=[0,1,2,3].map(j=>d=='L'||d=='R'?k*4+j:j*4+k); if(d=='R'||d=='D')idx.reverse(); const r=slide(idx.map(i=>G[i])); idx.forEach((i,j)=>G[i]=r[j]); }
    if(G.join()!=old){add();A.sfx('blip');api.score(score);paint();
      const can=G.some((v,i)=>!v||(i%4<3&&v==G[i+1])||(i<12&&v==G[i+4])); if(!can){over=true;A.sfx('over');api.over(score);splash(b,'NO MOVES LEFT','Score '+score+' · best tile '+Math.max(...G),'New board',reset);}} };
  const offK=A.keys(e=>{const d={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',ArrowDown:'D',a:'L',d:'R',w:'U',s:'D'}[e.key];if(d)move(d);});
  reset(); return offK;
}});

/* 44k Games Polish lap 3: Two Players (two people at one screen, pays nothing), the side panels, the Leaves marks, H / Tab / Enter on the card. */
/* 40d Games Polish lap 1: Tic-Tac-Toe. The rule lines (the four boards, the CPU, the score, the streak, the Learning question, tttStreak, the snapshot) are the old ones; drawing, keys, the card, records and looks are new. */
A.register('tictactoe', { mount(host, api){
  const INK='#2B2A26', PAPER='#FBF7EE', GOLD='#E9B33B', RED='#C9543F', TOUCH=('ontouchstart' in window)||(navigator.maxTouchPoints>0), TAPW=TOUCH?'Tap':'Press';   // 50o: the ask-twice lines say Press on a computer
  const wrap=el('div',{width:'480px',height:'480px',margin:'0 auto',position:'relative'}); wrap.dataset.gp='ttt-wrap'; host.appendChild(wrap);
  const b=el('div',{width:'480px',height:'480px',boxSizing:'border-box',backgroundColor:'#EADFC4',backgroundImage:'repeating-linear-gradient(0deg,rgba(201,84,63,.13) 0 24px,transparent 24px 48px),repeating-linear-gradient(90deg,rgba(201,84,63,.13) 0 24px,transparent 24px 48px)',border:'3px solid '+INK,borderRadius:'12px',position:'relative',fontFamily:A.font,overflow:'hidden',userSelect:'none',color:C.forest}); wrap.appendChild(b);
  let wins=0; let hintFn=()=>false; const hints=A.hinter(api,()=>hintFn());
  let dead=false; const tos=new Set(), later=(fn,ms)=>{ const id=setTimeout(()=>{ tos.delete(id); if(!dead)fn(); },ms); tos.add(id); return id; }, stopAll=()=>{ tos.forEach(clearTimeout); tos.clear(); };
  // ---- drawn marks: every look keeps an X shape and an O shape ----
  const svg=(inner)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="100%" height="100%" style="display:block;overflow:visible" fill="none" stroke-linecap="round" stroke-linejoin="round">'+inner+'</svg>';
  const two=(d,col,w)=>'<path d="'+d+'" stroke="'+INK+'" stroke-width="'+(w+4.4)+'"/><path d="'+d+'" stroke="'+col+'" stroke-width="'+w+'"/>';
  const ring=(r,col,w,extra)=>'<circle cx="24" cy="24" r="'+r+'" stroke="'+INK+'" stroke-width="'+(w+4.4)+'"/><circle cx="24" cy="24" r="'+r+'" stroke="'+col+'" stroke-width="'+w+'"/>'+(extra||'');
  const flipX=x=>'<g transform="translate(48,0) scale(-1,1)">'+x+'</g>';
  const oar=two('M12 37 L31 18','#C98A4B',3)+'<ellipse cx="34.5" cy="14.5" rx="4.6" ry="8" transform="rotate(45 34.5 14.5)" fill="#E2B56E" stroke="'+INK+'" stroke-width="2.4"/>';
  const arrow=two('M11 37 L33 15','#C98A4B',2.8)+'<path d="M40 8 L29 11.5 L36.5 19 Z" fill="#A9A59A" stroke="'+INK+'" stroke-width="2.4"/><path d="M15 33 l-6.5 -.5 M15 33 l.5 6.5" stroke="'+INK+'" stroke-width="2.6"/>';
  const rays=[0,1,2,3,4,5,6,7].map(i=>{ const a=i/8*6.2832+.3927, c=Math.cos(a), s=Math.sin(a); return '<path d="M'+(24+c*19.5).toFixed(1)+' '+(24+s*19.5).toFixed(1)+' L'+(24+c*22.5).toFixed(1)+' '+(24+s*22.5).toFixed(1)+'" stroke="'+INK+'" stroke-width="2.6"/>'; }).join('');
  const peb=(x,y,rx,ry,rot,col)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" transform="rotate('+rot+' '+x+' '+y+')" fill="'+col+'" stroke="'+INK+'" stroke-width="2.4"/>';
  const PEB_X=peb(13,13,7.5,5,45,'#A9A59A')+peb(35,13,7.5,5,-45,'#C9B79A')+peb(13,35,7.5,5,-45,'#C9B79A')+peb(35,35,7.5,5,45,'#8F9A94')+peb(24,24,5.6,5.2,0,'#DCD3BF');
  const PEB_O=[0,1,2,3,4,5].map(i=>{ const a=i/6*6.2832, x=(24+Math.cos(a)*14.5).toFixed(1), y=(24+Math.sin(a)*14.5).toFixed(1); return peb(x,y,4.4,6,(i*60),['#A9A59A','#C9B79A','#8F9A94'][i%3]); }).join('');
  const leafP=(x,y,rot,sc,col)=>'<g transform="translate('+x+' '+y+') rotate('+rot+') scale('+sc+')"><path d="M0 -19 Q12 -2 0 19 Q-12 -2 0 -19Z" fill="'+col+'" stroke="'+INK+'" stroke-width="'+(2.4/sc).toFixed(2)+'"/><path d="M0 -12 L0 13" stroke="'+INK+'" stroke-width="'+(1.5/sc).toFixed(2)+'"/></g>';
  const LEAF_X=leafP(24,24,45,1,'#D08A3C')+leafP(24,24,-45,1,'#7FA65A');
  const LEAF_O=[0,1,2,3,4,5,6,7].map(i=>{ const a=i/8*6.2832; return leafP((24+Math.cos(a)*14.5).toFixed(1),(24+Math.sin(a)*14.5).toFixed(1),i*45+14,.4,['#7FA65A','#D08A3C','#9DB86B','#C9A24B'][i%4]); }).join('');
  // 46c: the Acorns marks (an X of four acorns on two crossed stalks, an O ring of six), earned with medal points
  const acP=(x,y,rot,sc)=>{ const w=(2.4/sc).toFixed(2); return '<g transform="translate('+x+' '+y+') rotate('+rot+') scale('+sc+')"><path d="M-5.2 -1 Q-5.4 8 0 11 Q5.4 8 5.2 -1Z" fill="#D9A45B" stroke="'+INK+'" stroke-width="'+w+'"/><path d="M-6.8 -1 Q-6.6 -7.5 0 -8 Q6.6 -7.5 6.8 -1Z" fill="#8A5A33" stroke="'+INK+'" stroke-width="'+w+'"/><path d="M0 -8 L0 -11" stroke="'+INK+'" stroke-width="'+w+'"/></g>'; };
  const ACORN_X=two('M17 17 L31 31 M31 17 L17 31','#A9713F',2.6)+acP(11.5,11.5,-45,1.02)+acP(36.5,11.5,45,1.02)+acP(11.5,36.5,-135,1.02)+acP(36.5,36.5,135,1.02);
  const ACORN_O=[0,1,2,3,4,5].map(i=>{ const a=i/6*6.2832; return acP((24+Math.cos(a)*14.5).toFixed(1),(24+Math.sin(a)*14.5).toFixed(1),i*60+90,.62); }).join('');
  // 50o: the Feathers marks (an X of two crossed feathers, an O that is a woven nest with one egg), earned with 5 cups
  const feaP=(rot,col)=>'<g transform="translate(24 24) rotate('+rot+')"><path d="M0 -22 Q7.5 -12 5.5 2 Q4 8 0 11 Q-4 8 -5.5 2 Q-7.5 -12 0 -22Z" fill="'+col+'" stroke="'+INK+'" stroke-width="2.4"/><path d="M0 -14 L0 21" stroke="'+INK+'" stroke-width="2.8"/><path d="M0 -3 L5 -8 M0 4 L-5 -1" stroke="'+INK+'" stroke-width="1.5"/></g>';
  const FEA_X=feaP(45,'#4F7F86')+feaP(-45,'#D9A45B');
  const FEA_O=ring(13,'#B98A52',6.5,'<circle cx="24" cy="24" r="13" stroke="#7A5530" stroke-width="2.2" stroke-dasharray="4.2 3.97"/><ellipse cx="24" cy="24.5" rx="3.7" ry="4.7" fill="#CFE0DF" stroke="'+INK+'" stroke-width="2"/>');
  const LOOKS=[
    {k:'twig',n:'Twigs',need:0,X:two('M11 11 L37 37 M37 11 L11 37','#A9713F',5)+'<path d="M18 18 l-1 -7 M30 18 l7 -1 M30 30 l1 7" stroke="'+INK+'" stroke-width="2.6"/>',O:ring(13,'#6FA85F',5,'<circle cx="24" cy="24" r="13" stroke="#2F6B3C" stroke-width="4" stroke-dasharray="2.5 7.71"/>')},
    {k:'oar',n:'Oars',need:3,X:oar+flipX(oar),O:ring(13,'#F4EFE2',6,'<circle cx="24" cy="24" r="13" stroke="'+RED+'" stroke-width="6" stroke-dasharray="10.21 10.21" stroke-linecap="butt"/>')},
    {k:'arrow',n:'Arrows',need:8,X:arrow+flipX(arrow),O:'<circle cx="24" cy="24" r="16" fill="#F4EFE2" stroke="'+INK+'" stroke-width="2.6"/><circle cx="24" cy="24" r="10.5" fill="'+RED+'" stroke="'+INK+'" stroke-width="2.2"/><circle cx="24" cy="24" r="5" fill="#F4EFE2" stroke="'+INK+'" stroke-width="2.2"/>'},
    {k:'star',n:'Gold Star',need:15,X:'<path d="M9 9 L24 17 L39 9 L31 24 L39 39 L24 31 L9 39 L17 24 Z" fill="'+GOLD+'" stroke="'+INK+'" stroke-width="2.8"/>',O:ring(11.5,GOLD,5)+rays},
    {k:'stone',n:'Pebbles',need:3,m:1,X:PEB_X,O:PEB_O},
    {k:'leaf',n:'Leaves',need:5,m:2,X:LEAF_X,O:LEAF_O},
    {k:'acorn',n:'Acorns',need:5,m:3,X:ACORN_X,O:ACORN_O},
    {k:'ribbon',n:'Ribbons',need:2,m:4,X:two('M11 11 L37 37',RED,6)+two('M37 11 L11 37','#4F7F86',6)+'<circle cx="24" cy="24" r="4.6" fill="'+GOLD+'" stroke="'+INK+'" stroke-width="2.4"/>',O:ring(13,'#4F7F86',6,'<circle cx="24" cy="24" r="13" stroke="#F4EFE2" stroke-width="6" stroke-dasharray="2.4 5.77" stroke-linecap="butt"/>')},
    {k:'feather',n:'Feathers',need:5,m:4,X:FEA_X,O:FEA_O}];   // 50o: m 4 again: the Feathers come with the silver cup (5 cups)   // 48f: m 4: earned by Trophy Match cups (REC.tw); picked on the Trophy page   // 46c: m 3: read from the medal points; picked on the Medals page   // 44k: earned by finished Two Players rounds (m 2: read from REC.dg)   // 42o: earned in Three Stones (m: read from REC.sw)
  const lockArt='<svg viewBox="0 0 24 24" width="12" height="12" style="vertical-align:-1px;margin-right:3px" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor" fill-opacity=".25"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  // ---- records on this device (they only ever grow; a file that cannot be read is left alone) ----
  const RK='wl-ttt-rec'; let REC={w:0,l:0,d:0,g:0,bs:0,v:{},lk:'twig'}, recBad=false;
  try{ const t=localStorage.getItem(RK); if(t){ const o=JSON.parse(t); if(o&&typeof o=='object'&&!Array.isArray(o)){ REC=Object.assign(REC,o); if(!REC.v||typeof REC.v!='object')REC.v={}; } else recBad=true; } }catch(e){ recBad=true; }
  const recSave=()=>{ if(recBad)return; try{ localStorage.setItem(RK,JSON.stringify(REC)); }catch(e){} };
  // ---- 46c medals: bronze, silver and gold in each of the three games, worked out each time from records that already exist (nothing new is stored) ----
  const MT=[3,5,8], MS=[3,8,15], MD=[5,12,25], MCOL=['','#C98A4B','#C9CCC6',GOLD], MNAME=['','Bronze','Silver','Gold'];
  const medOf=(v,L)=>v>=L[2]?3:v>=L[1]?2:v>=L[0]?1:0, medL=m=>m=='s'?MS:m=='d'?MD:MT, medV=m=>Math.max(0,Math.floor(+(m=='s'?REC.sw:m=='d'?REC.dg:REC.bs)||0)), medT=m=>medOf(medV(m),medL(m)), medPts=()=>medT('c')+medT('s')+medT('d');
  const medWhat=(m,n)=>m=='s'?n+' wins':m=='d'?n+' rounds':'a streak of '+n, medLine=m=>{ const t=medT(m); return t>=3?'You hold the Gold medal here.':'Next medal: '+MNAME[t+1]+' at '+medWhat(m,medL(m)[t])+'.'; };
  const medArt=t=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="100%" height="100%" style="display:block" fill="none" stroke-linecap="round" stroke-linejoin="round">'+(t?'<path d="M13 3 H22 L27 21 H18Z" fill="'+RED+'" stroke="'+INK+'" stroke-width="2.4"/><path d="M35 3 H26 L21 21 H30Z" fill="#4F7F86" stroke="'+INK+'" stroke-width="2.4"/><circle cx="24" cy="31" r="13" fill="'+MCOL[t]+'" stroke="'+INK+'" stroke-width="2.8"/><circle cx="24" cy="31" r="8.8" stroke="rgba(43,42,38,.42)" stroke-width="1.6"/><path d="M20.8 27.8 L27.2 34.2 M27.2 27.8 L20.8 34.2" stroke="'+INK+'" stroke-width="2.4"/>':'<path d="M13 3 H22 L27 21 H18Z M35 3 H26 L21 21 H30Z" stroke="rgba(43,42,38,.42)" stroke-width="2" stroke-dasharray="3 3.4"/><circle cx="24" cy="31" r="13" stroke="rgba(43,42,38,.42)" stroke-width="2.2" stroke-dasharray="3.4 3.4"/>')+'</svg>';
  const earned=l=>(l.m==4?(REC.tw||0):l.m==3?medPts():l.m==2?(REC.dg||0):l.m?(REC.sw||0):(REC.w||0))>=l.need, lookNow=()=>{ const l=LOOKS.find(x=>x.k==REC.lk); return l&&earned(l)?l:LOOKS[0]; };
  // 48f: the drawn cup of the Trophy Match (on: gold; off: its empty dashed place)
  const cupArt=(on,col)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="100%" height="100%" style="display:block" fill="none" stroke-linecap="round" stroke-linejoin="round">'+(on?two('M14 12 H8 Q8 23 16 24',col&&col!=GOLD?col:'#C9A24B',2.2)+two('M34 12 H40 Q40 23 32 24',col&&col!=GOLD?col:'#C9A24B',2.2)+'<rect x="21.4" y="28" width="5.2" height="9" fill="#C98A4B" stroke="'+INK+'" stroke-width="2.4"/><path d="M13 7 H35 V17 Q35 29.5 24 29.5 Q13 29.5 13 17 Z" fill="'+(col||GOLD)+'" stroke="'+INK+'" stroke-width="2.8"/><path d="M17.5 11 V18" stroke="rgba(255,255,255,.65)" stroke-width="2.4"/><path d="M21.6 13.6 l4.8 4.8 m0 -4.8 l-4.8 4.8" stroke="'+INK+'" stroke-width="2.2"/><path d="M14 43 Q14 36.5 24 36.5 Q34 36.5 34 43 Z" fill="#8A5A33" stroke="'+INK+'" stroke-width="2.6"/>':'<path d="M13 7 H35 V17 Q35 29.5 24 29.5 Q13 29.5 13 17 Z M24 29.5 V36.5 M14 43 Q14 36.5 24 36.5 Q34 36.5 34 43 Z M13 12 H8 Q8 23 15 24 M35 12 H40 Q40 23 33 24" stroke="rgba(43,42,38,.42)" stroke-width="2" stroke-dasharray="3 3.4"/>')+'</svg>';
  // Variants: Classic is free; 4x4, 5x5 and Misere are unlocked in the Upgrade Workshop.
  const VARS={classic:{n:3,k:3,t:'Classic',m:1}, misere:{n:3,k:3,t:'Mis\u00e8re',mis:1,m:1.5,u:'misere'}, big4:{n:4,k:4,t:'4 by 4',m:2,u:'big4'}, big5:{n:5,k:4,t:'5 by 5',m:3,u:'big5'}};
  let vid='classic'; try{ vid=localStorage.getItem('wl-ttt-var')||'classic'; }catch(e){} if(!VARS[vid]||(VARS[vid].u&&!A.U(VARS[vid].u)))vid='classic';
  let V, LINES, NN;
  const setVar=id=>{ V=VARS[id]; vid=id; NN=V.n*V.n; LINES=[]; const n=V.n,k=V.k;
    for(let r=0;r<n;r++)for(let c=0;c<n;c++)for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){ const er=r+dr*(k-1), ec=c+dc*(k-1); if(er<0||er>=n||ec<0||ec>=n)continue; LINES.push([...Array(k)].map((_,i)=>(r+dr*i)*n+(c+dc*i))); } };
  setVar(vid);
  const line3=s=>{ for(const l of LINES){ const p=s[l[0]]; if(p&&l.every(i=>s[i]==p))return p; } return null; };
  const winner=s=>{ const p=line3(s); if(p)return V.mis?(p=='X'?'O':'X'):p; return s.every(x=>x)?'D':null; };
  const heur=s=>{ let v=0; for(const l of LINES){ let o=0,x=0; for(const i of l){ if(s[i]=='O')o++; else if(s[i]=='X')x++; } if(o&&!x)v+=Math.pow(8,o); else if(x&&!o)v-=Math.pow(8,x)*1.1; } return V.mis?-v:v; };
  let deadline=0; const ABORT={};
  const nega=(s,p,depth,a,be)=>{ if(performance.now()>deadline)throw ABORT; const w=winner(s);
    if(w){ if(w=='D')return 0; return (w==p?1:-1)*(100000+depth); }
    if(!depth)return (p=='O'?1:-1)*heur(s);
    let best=-1e9; const q=p=='X'?'O':'X';
    for(let i=0;i<NN;i++){ if(s[i])continue; s[i]=p; const v=-nega(s,q,depth-1,-be,-a); s[i]=null; if(v>best)best=v; if(v>a)a=v; if(a>=be)break; } return best; };
  const ai=(s0,who='O')=>{ const s=s0.slice();   // 42o: the search works on a copy (a search cut off by its time limit left marks nobody could see on the real board)
    const empty=s.map((v,i)=>v?-1:i).filter(i=>i>=0); if(!empty.length)return -1;
    if(Math.random()<A.D(.45,.12,0))return empty[Math.random()*empty.length|0];
    const maxD=V.n==3?9:V.n==4?4:3; deadline=performance.now()+600; let pick=empty[0];
    try{ for(let d=1;d<=maxD;d++){ let best=-1e9, bp=pick; const ord=[pick,...empty.filter(i=>i!=pick)];
        for(const i of ord){ s[i]=who; const v=-nega(s,who=='O'?'X':'O',d-1,-1e9,1e9)+Math.random()*.01; s[i]=null; if(v>best){best=v;bp=i;} }
        pick=bp; if(best>=99000)break; } }catch(e){ if(e!==ABORT)throw e; }
    return pick; };
  // ---- 42o Three Stones: 3 marks each, then move one. Pays nothing, keeps its own records (sw, sl, sd, sg, sb in the record file). ----
  const SV={n:3,k:3,t:'Three Stones',m:0}, NEED_S=5, SMAX=30; let mode='c', sWins=0, sFirst='O', helpPage=1;
  const sOpen=()=>(REC.g||0)>=NEED_S;
  // ---- 44k Two Players: X and O are two people at one screen, on the board that is picked. Pays nothing, never saved, own counts (dg, dx, do, dd in the record file). ----
  const NEED_D=3; let dFirst='O', dX=0, dO=0, kbFoc=false, focId='', newMed=0;
  const dOpen=()=>(REC.g||0)>=NEED_D;
  // ---- 48f Trophy Match: a match against the CPU on the picked board, first to 3 round wins, taking turns going first. Pays nothing, never saved, own counts (tg, tw, tl, td in the record file). ----
  const NEED_T=8, TWIN=3, TMAXR=7; let tY=0, tC=0, tR=0, tFirst='O', tDone=false;
  const tOpen=()=>(REC.g||0)>=NEED_T;
  // 50o: the cup shelf: a bronze, a silver and a gold cup for 1, 5 and 12 cups won, worked out from `tw` each time (nothing new is stored)
  const CUPS=[1,5,12], cupN=()=>Math.max(0,Math.floor(+REC.tw||0)), cupT=()=>medOf(cupN(),CUPS), cupLine=()=>{ const c=cupT(); return 'Cups won on this device: '+(REC.tw||0)+'.'+(c>=3?' The shelf is full.':' '+MNAME[c+1]+' cup at '+CUPS[c]+'.'); };
  const tPoint=()=>tY==TWIN-1&&tC==TWIN-1?'both':tY==TWIN-1?'you':tC==TWIN-1?'the CPU':'', tMove=()=>'Your move'+(tPoint()?' \u00b7 cup point for '+tPoint():'');
  const movesS=(s,p)=>{ const e=[], own=[]; for(let i=0;i<9;i++){ if(!s[i])e.push(i); else if(s[i]==p)own.push(i); } const r=[]; if(own.length<3)e.forEach(t=>r.push([-1,t])); else own.forEach(f=>e.forEach(t=>r.push([f,t]))); return r; };
  const negaS=(s,p,depth,a,be)=>{ if(performance.now()>deadline)throw ABORT; const w=line3(s); if(w)return (w==p?1:-1)*(100000+depth); if(!depth)return (p=='O'?1:-1)*heur(s);
    let best=-1e9; const q=p=='X'?'O':'X';
    for(const m of movesS(s,p)){ const f=m[0], t=m[1]; if(f>=0)s[f]=null; s[t]=p; const v=-negaS(s,q,depth-1,-be,-a); s[t]=null; if(f>=0)s[f]=p; if(v>best)best=v; if(v>a)a=v; if(a>=be)break; } return best; };
  const aiS=(s0,who)=>{ const s=s0.slice(), mv=movesS(s,who); if(!mv.length)return null;
    if(Math.random()<A.D(.45,.12,0))return mv[Math.random()*mv.length|0];
    const maxD=A.D(2,4,6), q=who=='O'?'X':'O'; deadline=performance.now()+500; let pick=mv[0];
    try{ for(let d=1;d<=maxD;d++){ let best=-1e9, bp=pick;
        for(const m of [pick,...mv.filter(x=>x!=pick)]){ const f=m[0], t=m[1]; if(f>=0)s[f]=null; s[t]=who; const v=-negaS(s,q,d-1,-1e9,1e9)+Math.random()*.01; s[t]=null; if(f>=0)s[f]=who; if(v>best){best=v;bp=m;} }
        pick=bp; if(best>=99000)break; } }catch(e){ if(e!==ABORT)throw e; }
    return pick; };
  let cur=null, G=null, helpEl=null, kb=false; if(api.resume&&api.resume.wins)wins=api.resume.wins;
  api.snap&&api.snap(()=>{ const live=mode=='c'&&cur&&!winner(cur)&&cur.some(Boolean);   /* 42o: a Three Stones round is never saved; the Tic-Tac-Toe streak is */ return (wins||live)?{wins,vid,s:live?cur.slice():null}:null; });
  const start=(R)=>{ stopAll(); helpEl=null;
    if(mode=='s'){ const keep=vid; setVar('classic'); vid=keep; V=SV; sFirst=sFirst=='X'?'O':'X'; } else if(V===SV)setVar(vid);
    if(mode=='d')dFirst=dFirst=='X'?'O':'X';
    if(mode=='t'){ if(tDone){ tY=0; tC=0; tR=0; tDone=false; tFirst='O'; } tFirst=tFirst=='X'?'O':'X'; }
    if(R&&R.vid&&VARS[R.vid]&&R.s&&R.s.length==VARS[R.vid].n**2)setVar(R.vid);
    let RS=mode=='c'&&R&&R.s&&R.s.length==NN&&R.s.every(v=>v==null||v=='X'||v=='O')?R.s.slice():null; if(RS&&winner(RS))RS=null;   // a saved board that is already decided is not played (or paid) again
    b.innerHTML=''; const s=RS||Array(NN).fill(null); cur=s; const n=V.n, look0=()=>lookNow();
    let busy=false, over=false, quizUp=false, ov=null, overT=0, lastO=-1, kc=n*(n>>1)+(n>>1), armed=null, armT=0;
    const stones=mode=='s', duo=mode=='d', tro=mode=='t'; let slideI=-1, sel=-1, turns=0, turn=duo?dFirst:'X'; const cnt=p=>s.filter(v=>v==p).length, winS=()=>line3(s)||(turns>=SMAX?'D':null);
    const bar=el('div',{display:'flex',justifyContent:'center',gap:'4px',padding:'8px 6px 0',flexWrap:'nowrap'}); bar.dataset.gp='ttt-bar'; b.appendChild(bar);
    Object.entries(VARS).forEach(([id,v])=>{ const locked=v.u&&!A.U(v.u); const x=el('button',{border:'2px solid '+INK,borderRadius:'999px',padding:'3px 10px',fontFamily:A.font,fontWeight:700,fontSize:'12.5px',whiteSpace:'nowrap',cursor:locked?'default':'pointer',background:id==vid&&!stones?C.forest:PAPER,color:id==vid&&!stones?'#fff':locked?'#8a8a8a':C.forest});
      x.innerHTML=(locked?lockArt:'')+v.t+(v.m>1?' <span style="opacity:.75">x'+v.m+'</span>':''); x.dataset.var=id; x.dataset.locked=locked?1:0;
      x.onclick=()=>{ x.blur(); if(ov||quizUp)return; if(locked){ say('Unlock '+v.t+' in the Upgrade Workshop'); A.sfx('bad'); return; }
        if(tro&&id==vid)return;
        if(stones||tro){ const now=performance.now(); if(((id!=vid&&wins>0)||liveT())&&!(armed==id&&now<armT)){ arm(id,id!=vid&&wins>0?TAPW+' '+v.t+' again: your streak of '+wins+' starts over':TAPW+' '+v.t+' again: this match is dropped'); return; }
          mode='c'; if(id!=vid){ try{localStorage.setItem('wl-ttt-var',id);}catch(e){} if(tro)setVar(id); else vid=id; wins=0; } A.sfx('blip'); start(); return; }
        if(id==vid)return;
        if(duo){ const now=performance.now(); if((wins>0||(s.some(Boolean)&&!over))&&!(armed==id&&now<armT)){ arm(id,wins>0?TAPW+' '+v.t+' again: your streak of '+wins+' starts over':TAPW+' '+v.t+' again: this round is dropped'); return; }
          try{localStorage.setItem('wl-ttt-var',id);}catch(e){} setVar(id); wins=0; dFirst='O'; A.sfx('blip'); start(); return; }
        const now=performance.now(); if((wins>0||s.some(Boolean))&&!(armed==id&&now<armT)){ arm(id,wins>0?TAPW+' '+v.t+' again: your streak of '+wins+' starts over':TAPW+' '+v.t+' again: this round is dropped'); return; }
        try{localStorage.setItem('wl-ttt-var',id);}catch(e){} setVar(id); wins=0; A.sfx('blip'); start(); }; bar.appendChild(x); });
    const info=el('div',{textAlign:'center',fontWeight:700,fontSize:'16px',lineHeight:'26px',height:'26px',whiteSpace:'nowrap',overflow:'hidden',color:C.forest,padding:'0 8px'}); info.dataset.gp='ttt-info'; b.appendChild(info);
    const say=t=>{ info.textContent=t; }; say(stones?'Three Stones · you are X':tro?'Trophy Match \u00b7 round '+(tR+1)+' \u00b7 '+(tFirst=='X'?'you go first':'the CPU goes first'):duo?'Two Players · '+turn+' goes first':'You are X · streak '+wins);
    const sayD=()=>say(turn+' to move');
    const idle=()=>{ if(stones){ if(busy)say('The CPU is thinking'); else sayS(); } else if(duo)sayD(); else say(busy?'The CPU is thinking':tro?tMove():'Your move \u00b7 streak '+wins); };
    const arm=(id,txt)=>{ const T=performance.now()+4000; armed=id; armT=T; say(txt); A.sfx('blip'); later(()=>{ if(armed===id&&armT===T){ armed=null; if(!over&&!ov&&!quizUp)idle(); } },4000); };   // 48f
    const liveT=()=>tro&&!tDone&&(tR>0||s.some(Boolean));
    const sayS=()=>{ const nx=cnt('X'), late=turns>=SMAX-10?' · turn '+Math.min(SMAX,turns+1)+' of '+SMAX:'';   /* 46c: the last ten turns before the draw are counted out loud */ say((nx<3?'Your move: put down a mark ('+(3-nx)+' left)':sel>=0?'Now pick an empty square':'Your move: pick one of your marks')+late); };
    const SZ=336, grid=el('div',{position:'relative',display:'grid',gridTemplateColumns:'repeat('+n+',1fr)',gridTemplateRows:'repeat('+n+',1fr)',gap:n>3?'5px':'6px',width:SZ+'px',height:SZ+'px',boxSizing:'border-box',margin:'2px auto 0',background:stones?'#5E7F82':V.mis?'#8A4B6B':tro?'#A88A3C':'#9A6B3F',backgroundImage:'repeating-linear-gradient(90deg,rgba(0,0,0,.07) 0 3px,transparent 3px 19px)',border:'3px solid '+INK,padding:'8px',borderRadius:'14px',boxShadow:'0 5px 0 rgba(43,42,38,.28)'}); grid.dataset.gp='ttt-grid'; b.appendChild(grid);
    const ms=[], cs=s.map((_,i)=>{ const c=el('div',{position:'relative',background:PAPER,border:'2.5px solid '+INK,borderRadius:'9px',cursor:'pointer',boxSizing:'border-box',transition:'background .2s'}); c.dataset.gp='ttt-cell'; c.dataset.i=i;
      const m=el('div',{position:'absolute',inset:'11%',pointerEvents:'none'}); m.dataset.gp='ttt-mark'; c.appendChild(m); ms.push(m);
      c.onclick=()=>{ if(kb){ kb=false; } kc=i; deco(); play(i); };
      c.addEventListener('pointerenter',e=>{ if(e.pointerType!='mouse'||s[i]||busy||over||quizUp||(stones&&cnt('X')>=3&&sel<0))return; m.innerHTML=svg(duo&&turn=='O'?look0().O:look0().X); m.style.opacity='.22'; m.dataset.ghost=1; });
      c.addEventListener('pointerleave',()=>{ if(!s[i]&&m.dataset.ghost){ m.innerHTML=''; delete m.dataset.ghost; } });
      grid.appendChild(c); return c; });
    const lineSvg=document.createElementNS('http://www.w3.org/2000/svg','svg'); lineSvg.setAttribute('style','position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:visible;z-index:2'); lineSvg.dataset.gp='ttt-line'; grid.appendChild(lineSvg);
    const rule=el('div',{textAlign:'center',fontSize:'12px',fontWeight:600,lineHeight:'16px',margin:'10px 0 0',padding:'0 8px',whiteSpace:'nowrap',overflow:'hidden'},stones?'Three marks each. When yours are all down, move one. 3 in a row wins.':tro?(V.mis?'Trophy Match on Mis\u00e8re: whoever makes '+V.k+' in a row LOSES the round.':'Trophy Match: first to '+TWIN+' round wins. You take turns going first.'):duo?'Two players, one screen. Take turns. '+(V.mis?'Whoever makes '+V.k+' in a row LOSES.':V.k+' in a row wins.'):(V.mis?'Mis\u00e8re: whoever makes '+V.k+' in a row LOSES. ':'Get '+V.k+' in a row to win. ')+(TOUCH?'Tap a square.':'Click a square, or arrows / W A S D and Space.')); rule.dataset.gp='ttt-rule'; b.appendChild(rule);
    const foot=el('div',{display:'flex',alignItems:'center',justifyContent:'center',gap:'4px',margin:'6px 0 0',padding:'0 4px'}); b.appendChild(foot);
    const recL=el('div',{fontSize:'11.5px',fontWeight:700,letterSpacing:'.03em',background:PAPER,border:'2px solid '+INK,borderRadius:'999px',padding:'3px 6px',whiteSpace:'nowrap'}); recL.dataset.gp='ttt-rec'; foot.appendChild(recL);
    // 46c: a small paper card left of the board with the medal held in this game and what the next one takes; a press opens the Medals page
    const plq=el('div',{position:'absolute',left:'7px',top:(stones||duo||tro)?'63px':'150px',width:'54px',boxSizing:'border-box',background:PAPER,border:'2.5px solid '+INK,borderRadius:'11px',padding:'4px 1px 3px',textAlign:'center',fontSize:'9px',fontWeight:700,lineHeight:1.15,color:C.forest,cursor:'pointer'}); plq.dataset.gp='ttt-plq'; plq.onclick=e=>{ e.stopPropagation(); if(ov||quizUp)return; openHelp(tro?5:4); }; b.appendChild(plq);
    const plaque=()=>{ if(tro){ const c=Math.floor(+REC.tw||0); plq.dataset.tier=''; plq.dataset.cups=c; plq.dataset.shelf=cupT(); plq.innerHTML='<div style="font-size:10px">CUPS</div><div style="width:32px;height:32px;margin:2px auto 1px">'+cupArt(c>0,MCOL[cupT()])+'</div><div>'+c+' WON</div>'; return; } const m=mode, t=medT(m), L=medL(m); plq.dataset.tier=t; plq.innerHTML='<div style="font-size:10px">MEDAL</div><div style="width:32px;height:32px;margin:2px auto 1px">'+medArt(t)+'</div><div>'+(t>=3?'GOLD':'NEXT AT<br>'+(m=='s'?L[t]+' WINS':m=='d'?L[t]+' ROUNDS':'STREAK '+L[t]))+'</div>'; };
    // 46c: the moment a medal is earned: a banner over the board, two tones, a line on the end card
    const medUp=(m,t0,news)=>{ const t=medT(m); plaque(); if(t<=t0)return; newMed=t; news.push(MNAME[t]+' medal: '+medWhat(m,medL(m)[t-1]));
      A.tone(659,.12,'triangle',.05,.5); A.tone(880,.2,'triangle',.05,.64);
      const bn=el('div',{position:'absolute',left:'50%',top:'30px',transform:'translateX(-50%)',display:'flex',alignItems:'center',gap:'6px',background:PAPER,border:'3px solid '+INK,borderRadius:'999px',padding:'3px 14px 3px 6px',fontSize:'15px',fontWeight:700,whiteSpace:'nowrap',color:C.forest,boxShadow:'0 4px 0 rgba(43,42,38,.3)',zIndex:6,pointerEvents:'none'}); bn.dataset.gp='ttt-medban'; bn.innerHTML='<div style="width:30px;height:30px">'+medArt(t)+'</div>'+MNAME[t].toUpperCase()+' MEDAL'; b.appendChild(bn);
      if(!A.lowFx&&bn.animate)bn.animate([{transform:'translateX(-50%) scale(.5)',opacity:0},{transform:'translateX(-50%) scale(1.08)',opacity:1},{transform:'translateX(-50%) scale(1)',opacity:1}],{duration:320,easing:'ease-out'}); };
    const recLine=()=>{ plaque(); recL.textContent=tro?'MATCH \u00b7 YOU '+tY+' \u00b7 CPU '+tC+' \u00b7 ROUND '+Math.min(TMAXR,tR+(over?0:1)):duo?'MATCH · X '+dX+' · O '+dO:stones?'WINS '+(REC.sw||0)+' · STREAK '+sWins+' · BEST '+Math.max(REC.sb||0,sWins):'WINS '+(REC.w||0)+' · STREAK '+wins+' · BEST '+Math.max(REC.bs||0,wins); }; recLine();
    const helpB=el('button',{fontFamily:A.font,fontWeight:700,fontSize:'11.5px',padding:'4px 7px',borderRadius:'999px',border:'2px solid '+INK,background:C.lime,color:C.forest,cursor:'pointer',whiteSpace:'nowrap'},'How to play'); helpB.dataset.gp='ttt-help'; helpB.onclick=e=>{ e.stopPropagation(); helpB.blur(); openHelp(); }; foot.appendChild(helpB);
    const MB=el('button',{fontFamily:A.font,fontWeight:700,fontSize:'11.5px',padding:'4px 7px',borderRadius:'999px',border:'2px solid '+INK,background:stones?PAPER:'#CFE0DF',color:sOpen()||stones?C.forest:'#77807c',cursor:'pointer',whiteSpace:'nowrap'},tro?'Leave match':stones?'Tic-Tac-Toe':'Three Stones'); MB.dataset.gp='ttt-mode'; MB.dataset.locked=sOpen()||tro?0:1; if(tro){ MB.style.color=C.forest; MB.style.background=PAPER; } MB.onclick=e=>{ e.stopPropagation(); MB.blur(); if(tro)swapT(); else swap(); }; foot.appendChild(MB);
    const DB=el('button',{fontFamily:A.font,fontWeight:700,fontSize:'11.5px',padding:'4px 7px',borderRadius:'999px',border:'2px solid '+INK,background:duo?PAPER:'#E8D9B5',color:dOpen()||duo?C.forest:'#77807c',cursor:'pointer',whiteSpace:'nowrap'},duo?'One Player':'Two Players'); DB.dataset.gp='ttt-duo'; DB.dataset.locked=dOpen()?0:1; DB.onclick=e=>{ e.stopPropagation(); DB.blur(); swapD(); }; foot.appendChild(DB); if(tro)DB.style.display='none';
    // 48f: the Trophy Match card right of the board in Tic-Tac-Toe (a press starts a match; locked it opens its card page)
    if(!stones&&!duo&&!tro){ const tc=el('button',{position:'absolute',right:'7px',top:'150px',width:'54px',boxSizing:'border-box',background:'#FFF3C4',border:'2.5px solid '+INK,borderRadius:'11px',padding:'4px 1px 3px',textAlign:'center',fontFamily:A.font,fontSize:'9px',fontWeight:700,lineHeight:1.15,color:tOpen()?C.forest:'#77807c',cursor:'pointer'}); tc.dataset.gp='ttt-tro'; tc.dataset.locked=tOpen()?0:1; if(!tOpen())tc.style.background=PAPER;
      tc.innerHTML='<div style="font-size:9.5px">TROPHY</div><div style="width:32px;height:32px;margin:2px auto 1px">'+cupArt(tOpen())+'</div><div>'+(tOpen()?'PLAY A<br>MATCH':'AFTER '+NEED_T+'<br>ROUNDS')+'</div>'; tc.onclick=e=>{ e.stopPropagation(); tc.blur(); swapT(); }; b.appendChild(tc); }
    const swapT=()=>{ if(ov||quizUp||helpEl)return false;
      if(tro){ const now=performance.now(); if(liveT()&&!(armed=='L'&&now<armT)){ arm('L',TAPW+' again: this match is dropped'); return false; } mode='c'; A.sfx('blip'); start(); return true; }
      if(!tOpen()){ A.sfx('bad'); openHelp(5); return false; }
      if(!stones&&!duo){ const liveR=s.some(Boolean)&&!over, now=performance.now(); if(liveR&&!(armed=='T'&&now<armT)){ arm('T',wins>0?TAPW+' again: your streak of '+wins+' starts over':TAPW+' again: this round is dropped'); return false; }
        if(liveR)wins=0; }
      mode='t'; tY=0; tC=0; tR=0; tDone=false; tFirst='O'; A.sfx('blip'); start(); return true; };
    // 44k: into Two Players and back. From an empty Tic-Tac-Toe board the streak is kept and waits; from the middle of a round the round and the streak are dropped (asked twice), as with Three Stones.
    const swapD=()=>{ if(ov||quizUp||helpEl)return false;
      if(duo){ mode='c'; A.sfx('blip'); start(); return true; }
      if(!dOpen()){ A.sfx('bad'); openHelp(3); return false; }
      if(!stones&&!tro){ const liveR=s.some(Boolean)&&!over, now=performance.now(); if(liveR&&!(armed=='D'&&now<armT)){ arm('D',wins>0?TAPW+' again: your streak of '+wins+' starts over':TAPW+' again: this round is dropped'); return false; }
        if(liveR)wins=0; }
      mode='d'; dFirst='O'; dX=0; dO=0; A.sfx('blip'); start(); return true; };
    // 44k: a panel on each side of the board. Two Players: whose turn it is and the match so far. Three Stones: the marks still in hand.
    const sides=(stones||duo||tro)?['X','O'].map((p,j)=>{ const d=el('div',{position:'absolute',top:'150px',width:'54px',boxSizing:'border-box',background:PAPER,border:'2.5px solid '+INK,borderRadius:'11px',padding:'5px 2px 4px',textAlign:'center',fontSize:'10px',fontWeight:700,lineHeight:1.2,color:C.forest,transition:'box-shadow .15s'}); d.style[j?'right':'left']='7px'; d.dataset.gp='ttt-side'; d.dataset.p=p; b.appendChild(d); return d; }):[];
    const side=()=>{ sides.forEach((d,j)=>{ const p=j?'O':'X', L=lookNow(), art=svg(j?L.O:L.X), on=!over&&(duo?turn==p:(busy?j==1:j==0)); d.dataset.on=on?1:0; d.style.boxShadow=on?'0 0 0 3.5px '+GOLD:'none';
      if(tro){ const wv=j?tC:tY; d.dataset.wins=wv; d.innerHTML='<div>'+(j?'CPU':'YOU')+'</div><div style="width:34px;height:34px;margin:4px auto 4px">'+art+'</div><div style="display:flex;justify-content:center;gap:2px">'+[0,1,2].map(q=>'<div style="width:12px;height:12px;box-sizing:border-box;border-radius:50%;'+(q<wv?'background:'+GOLD+';border:2px solid '+INK:'border:2px solid rgba(43,42,38,.32)')+'"></div>').join('')+'</div><div style="font-size:9px;margin-top:3px">ROUNDS<br>WON</div>'; }
      else if(duo)d.innerHTML='<div>PLAYER</div><div style="width:34px;height:34px;margin:4px auto 3px">'+art+'</div><div style="font-size:19px;line-height:1.1" data-gp="ttt-dwin">'+(j?dO:dX)+'</div><div style="font-size:9px;margin-top:2px;opacity:'+(on?1:.25)+'">'+(over?'&nbsp;<br>&nbsp;':'YOUR<br>TURN')+'</div>';
      else { const hand=3-cnt(p); d.dataset.hand=hand; d.innerHTML='<div>'+(j?'CPU':'YOU')+'</div>'+[0,1,2].map(q=>'<div style="width:28px;height:28px;margin:4px auto 0;box-sizing:border-box;'+(q<hand?'':'border:2px dashed rgba(43,42,38,.35);border-radius:50%')+'">'+(q<hand?art:'')+'</div>').join('')+'<div style="font-size:9px;margin-top:4px">'+(hand?'IN<br>HAND':'MOVE<br>ONE')+'</div>'; } }); };
    // 42o: into Three Stones and back. A live Tic-Tac-Toe round with marks on it is dropped with its streak (asked twice); from an empty board the streak is kept.
    const swap=()=>{ if(ov||quizUp||helpEl)return false;
      if(!stones){ if(!sOpen()){ A.sfx('bad'); openHelp(2); return false; }
        const liveR=!duo&&!tro&&s.some(Boolean)&&!over, now=performance.now(); if(liveR&&!(armed=='S'&&now<armT)){ arm('S',wins>0?TAPW+' again: your streak of '+wins+' starts over':TAPW+' again: this round is dropped'); return false; }
        if(liveR)wins=0; mode='s'; } else mode='c';
      A.sfx('blip'); start(); return true; };
    const deco=()=>{ cs.forEach((c,i)=>{ const sh=[]; if(i==lastO&&!over)sh.push('inset 0 0 0 3px #E9A23B'); if(stones&&i==sel&&!over)sh.push('inset 0 0 0 5px '+GOLD); if(kb&&i==kc&&!over&&!ov)sh.push('0 0 0 4px '+C.gold); c.style.boxShadow=sh.join(','); c.style.zIndex=i==slideI?2:(kb&&i==kc&&!over)?1:0; }); side(); };
    hintFn=()=>{ if(stones||duo||tro||busy||over||winner(s))return false; const old=A.diff; A.diff='hard'; const m=ai(s,'X'); A.diff=old; if(m<0)return false; A.pulse(cs[m],C.gold); }; hints.reset();
    const put=(i,p,anim)=>{ s[i]=p; const m=ms[i]; delete m.dataset.ghost; m.innerHTML=svg(p=='X'?look0().X:look0().O); m.style.opacity='1'; m.dataset.p=p; cs[i].style.cursor='default';
      if(anim&&!A.lowFx){ m.style.transition='none'; m.style.transform='scale(.35) rotate(-25deg)'; void m.offsetWidth; m.style.transition='transform .17s cubic-bezier(.3,1.7,.6,1)'; m.style.transform=''; } };
    const lift=i=>{ s[i]=null; const m=ms[i]; m.innerHTML=''; delete m.dataset.p; delete m.dataset.ghost; cs[i].style.cursor='pointer'; };
    const newLooks=(had,news)=>{ const nl=LOOKS.filter(l=>earned(l)&&had.indexOf(l.k)<0); if(nl.length){ REC.lk=nl[nl.length-1].k; news.push('New marks: '+nl.map(x=>x.n).join(' and ')); relook(); } };   /* 46c: two sets earned by one round are both named */   // 42o: the new marks show on the board at once
    const relook=()=>{ s.forEach((p,i)=>{ if(p)ms[i].innerHTML=svg(p=='X'?look0().X:look0().O); else { ms[i].innerHTML=''; delete ms[i].dataset.ghost; } }); side(); };
    const madeLine=()=>{ for(const l of LINES){ const p=s[l[0]]; if(p&&l.every(i=>s[i]==p))return l; } return null; };
    const mid=i=>[cs[i].offsetLeft+cs[i].offsetWidth/2, cs[i].offsetTop+cs[i].offsetHeight/2];
    // 44k: in Three Stones a moved mark slides from its old square to the new one (Animations on only)
    const slide=(f0,t0,p)=>{ const a=mid(f0); lift(f0); put(t0,p,0); if(A.lowFx)return; const z=mid(t0), m=ms[t0]; slideI=t0; m.dataset.slid=1; m.style.transition='none'; m.style.transform='translate('+(a[0]-z[0])+'px,'+(a[1]-z[1])+'px)'; void m.offsetWidth; m.style.transition='transform .22s ease-out'; m.style.transform=''; later(()=>{ slideI=-1; deco(); },250); };
    const strike=(l,mine)=>{ const [x1,y1]=mid(l[0]), [x2,y2]=mid(l[l.length-1]), len=Math.hypot(x2-x1,y2-y1), ex=(x2-x1)/len*cs[0].offsetWidth*.3, ey=(y2-y1)/len*cs[0].offsetWidth*.3, L=len+2*Math.hypot(ex,ey);
      l.forEach(i=>{ cs[i].style.background=mine?'#EEF3C9':'#F6D9CF'; cs[i].dataset.win=1; });
      [[INK,11],[mine?GOLD:RED,5.5]].forEach(([col,w])=>{ const p=document.createElementNS('http://www.w3.org/2000/svg','line'); p.setAttribute('x1',x1-ex); p.setAttribute('y1',y1-ey); p.setAttribute('x2',x2+ex); p.setAttribute('y2',y2+ey); p.setAttribute('stroke',col); p.setAttribute('stroke-width',w); p.setAttribute('stroke-linecap','round'); lineSvg.appendChild(p);
        if(!A.lowFx){ p.style.strokeDasharray=L; p.style.strokeDashoffset=L; void p.getBoundingClientRect(); p.style.transition='stroke-dashoffset .32s ease-out'; p.style.strokeDashoffset=0; } });
      if(mine){ l.forEach((i,j)=>{ A.tone(523+j*131,.14,'triangle',.05,j*.09); }); if(!A.lowFx)l.forEach((i,j)=>later(()=>sparks(i),j*90)); } };
    const sparks=i=>{ const [cx,cy]=mid(i); for(let j=0;j<7;j++){ const a=j/7*6.283+.4, d=30+Math.random()*16, q=el('div',{position:'absolute',left:(cx-4)+'px',top:(cy-4)+'px',width:'8px',height:'8px',borderRadius:'50%',background:GOLD,border:'1.5px solid '+INK,pointerEvents:'none',zIndex:3,transition:'transform .45s ease-out, opacity .45s ease-in'}); q.dataset.gp='ttt-spark'; grid.appendChild(q); void q.offsetWidth; q.style.transform='translate('+(Math.cos(a)*d).toFixed(0)+'px,'+(Math.sin(a)*d).toFixed(0)+'px) scale(.4)'; q.style.opacity='0'; later(()=>q.remove(),480); } };
    if(RS){ s.forEach((p,i)=>p&&put(i,p)); }
    const endS=w=>{ over=true; busy=false; sel=-1; const l=madeLine(), mine=w=='X'; if(l)strike(l,mine); deco();
      if(mine){ sWins++; A.sfx('win'); } else if(w=='O')A.sfx('over'); else A.sfx('blip');
      const lost=w=='O'?sWins:0; if(w=='O')sWins=0;
      const news=[], had=LOOKS.filter(earned).map(x=>x.k), mt0=medT('s'); REC.sg=(REC.sg||0)+1; const key=w=='X'?'sw':w=='O'?'sl':'sd'; REC[key]=(REC[key]||0)+1;
      if(sWins>(REC.sb||0)){ REC.sb=sWins; if(sWins>1)news.push('New best streak: '+sWins); }
      medUp('s',mt0,news); newLooks(had,news); recSave(); recLine(); say(mine?'You win!':w=='O'?'The CPU wins this round':'A draw');
      if(w=='O'&&!A.lowFx&&b.animate)b.animate([{transform:'translateX(0)'},{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(0)'}],{duration:260});
      later(()=>endScreen(w,0,lost,news),A.lowFx?700:950); };
    const endD=w=>{ over=true; busy=false; const l=madeLine(); if(l)strike(l,!V.mis);
      if(w=='X')dX++; else if(w=='O')dO++; if(w=='D')A.sfx('blip'); else A.sfx('win');
      const news=[], had=LOOKS.filter(earned).map(x=>x.k), mt0=medT('d'); REC.dg=(REC.dg||0)+1; const key=w=='X'?'dx':w=='O'?'do':'dd'; REC[key]=(REC[key]||0)+1;
      medUp('d',mt0,news); newLooks(had,news); recSave(); recLine(); say(w=='D'?'A draw':w+' wins the round!'); deco();
      later(()=>endScreen(w,0,0,news),A.lowFx?700:950); };
    function playD(i){ if(busy||over||winner(s))return; if(s[i]){ A.tone(180,.06,'square',.03); return; } armed=null; put(i,turn,1); lastO=i; A.sfx('blip'); A.tone(turn=='X'?620:466,.07,'triangle',.04); const w=winner(s); if(w)return endD(w); turn=turn=='X'?'O':'X'; sayD(); deco(); }
    // 48f: a Trophy Match round. Nothing is paid and the Tic-Tac-Toe records and streak are not touched; a finished match is counted (tg, tw, tl, td).
    const endT=w=>{ over=true; busy=false; const l=madeLine(), mine=w=='X'; if(l)strike(l,mine); tR++; if(mine)tY++; else if(w=='O')tC++;
      if(mine)A.sfx('win'); else if(w=='O')A.sfx('over'); else A.sfx('blip');
      const news=[]; let res=null;
      if(tY>=TWIN||tC>=TWIN||tR>=TMAXR){ tDone=true; res=tY>tC?'w':tC>tY?'l':'d'; const had=LOOKS.filter(earned).map(x=>x.k), ct0=cupT(); REC.tg=(REC.tg||0)+1; const key=res=='w'?'tw':res=='l'?'tl':'td'; REC[key]=(REC[key]||0)+1;
        if(cupT()>ct0){ const c=cupT(); news.push(MNAME[c]+' cup on the shelf: '+CUPS[c-1]+(CUPS[c-1]==1?' cup':' cups')+' won'); }   // 50o
        if(res=='w'){ [523,659,784,1047].forEach((f2,j)=>A.tone(f2,.16,'triangle',.05,.45+j*.11));
          const bn=el('div',{position:'absolute',left:'50%',top:'30px',transform:'translateX(-50%)',display:'flex',alignItems:'center',gap:'6px',background:PAPER,border:'3px solid '+INK,borderRadius:'999px',padding:'3px 14px 3px 6px',fontSize:'15px',fontWeight:700,whiteSpace:'nowrap',color:C.forest,boxShadow:'0 4px 0 rgba(43,42,38,.3)',zIndex:6,pointerEvents:'none'}); bn.dataset.gp='ttt-cupban'; bn.innerHTML='<div style="width:30px;height:30px">'+cupArt(1)+'</div>YOU TAKE THE CUP'; b.appendChild(bn);
          if(!A.lowFx&&bn.animate)bn.animate([{transform:'translateX(-50%) scale(.5)',opacity:0},{transform:'translateX(-50%) scale(1.08)',opacity:1},{transform:'translateX(-50%) scale(1)',opacity:1}],{duration:320,easing:'ease-out'});
          if(!A.lowFx)s.forEach((p,i)=>{ if(p=='X')later(()=>sparks(i),350+i*45); }); }
        newLooks(had,news); recSave(); }
      recLine(); deco(); say(res=='w'?'The cup is yours!':res=='l'?'The CPU takes the cup':res=='d'?'The match is drawn':mine?'You win the round!':w=='O'?'The CPU wins this round':'A draw');
      if(w=='O'&&!A.lowFx&&b.animate)b.animate([{transform:'translateX(0)'},{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(0)'}],{duration:260});
      later(()=>endScreen(w,0,0,news,res),A.lowFx?700:950); };
    const end=w=>{ if(stones)return endS(w); if(tro)return endT(w); over=true; busy=false; const l=madeLine(), mine=w=='X'; if(l)strike(l,mine); deco();
      if(w=='X'){wins++;A.sfx('win');api.stat&&api.stat('tttStreak',wins);}else if(w=='O'){A.sfx('over');}else A.sfx('blip');
      const sc=Math.round((w=='X'?wins*100:w=='D'?50:0)*V.m); if(w=='X')api.perfect&&api.perfect(); api.score(sc); api.over(sc);
      const lostStreak=w=='O'?wins:0; if(w=='O')wins=0;
      const news=[], had=LOOKS.filter(earned).map(x=>x.k), mt0=medT('c'); REC.g=(REC.g||0)+1; const key=w=='X'?'w':w=='O'?'l':'d'; REC[key]=(REC[key]||0)+1;
      const rv=REC.v[vid]=(REC.v[vid]&&typeof REC.v[vid]=='object')?REC.v[vid]:{}; rv[key]=(rv[key]||0)+1;
      if(wins>(REC.bs||0)){ REC.bs=wins; if(wins>1)news.push('New best streak: '+wins); }
      medUp('c',mt0,news); newLooks(had,news);
      recSave(); recLine(); say(w=='X'?'You win! +'+sc+' points':w=='O'?'The CPU wins this round':'A draw: +'+sc+' points');
      if(w=='O'&&!A.lowFx&&b.animate)b.animate([{transform:'translateX(0)'},{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(0)'}],{duration:260});
      later(()=>endScreen(w,sc,lostStreak,news),A.lowFx?700:950); };
    const endScreen=(w,sc,lostStreak,news,res)=>{ overT=performance.now()+300; ov=el('div',{position:'absolute',inset:0,background:'rgba(1,60,45,.26)',display:'flex',alignItems:'flex-end',justifyContent:'center',padding:'0 0 8px',boxSizing:'border-box',zIndex:5}); ov.dataset.gp='ttt-end';   // the card sits low so the board and the struck line stay in view
      const card=el('div',{background:PAPER,border:'3px solid '+INK,borderRadius:'16px',padding:'8px 12px 8px 16px',width:'446px',boxSizing:'border-box',display:'flex',alignItems:'center',gap:'10px',boxShadow:'0 5px 0 rgba(43,42,38,.35)'});
      const left=el('div',{flex:'1',textAlign:'left',minWidth:0}), right=el('div',{flex:'none',display:'flex',flexDirection:'column',alignItems:'stretch',gap:'5px',textAlign:'center'}); card.append(left,right);
      left.appendChild(el('div',{fontSize:'25px',fontWeight:700,color:w=='O'&&!duo?'#A8442F':C.forest,lineHeight:1.1},res?(res=='w'?'YOU TAKE THE CUP':res=='l'?'THE CPU TAKES IT':'MATCH DRAWN'):duo?(w=='D'?'DRAW':w+' WINS'):w=='X'?'YOU WIN':w=='O'?'CPU WINS':'DRAW')); if(res){ left.firstChild.style.fontSize='22px'; left.firstChild.dataset.gp='ttt-matchend'; left.firstChild.style.color=res=='l'?'#A8442F':C.forest; }
      const ln=t=>left.appendChild(el('div',{fontSize:'13px',fontWeight:600,margin:'3px 0 0',lineHeight:1.25},t));
      if(stones){ ln(w=='X'?'Three Stones streak: '+sWins+'.':w=='O'?(lostStreak>0?'Your Three Stones streak of '+lostStreak+' is over.':'No streak yet. Try again.'):'Nobody made 3 in a row in '+SMAX+' turns.'); ln('This game pays no points.'); }
      else if(tro){ if(V.mis&&w!='D')ln(w=='X'?'The CPU had to make '+V.k+' in a row.':'You made '+V.k+' in a row.');
        if(res)ln('The match ends '+tY+' to '+tC+' after '+tR+' round'+(tR==1?'':'s')+'.'); else ln('Match: you '+tY+' \u00b7 CPU '+tC+'. First to '+TWIN+'. '+(tFirst=='X'?'The CPU goes':'You go')+' first next.');
        ln('This game pays no points.'); }
      else if(duo){ if(V.mis&&w!='D')ln((w=='X'?'O':'X')+' made '+V.k+' in a row.'); ln('This match: X '+dX+' · O '+dO+'. '+(dFirst=='X'?'O':'X')+' goes first next.'); ln('This game pays no points.'); }
      else { if(V.mis&&w!='D')ln(w=='X'?'The CPU had to make '+V.k+' in a row.':'You made '+V.k+' in a row.');
      if(w=='X'){ ln('Streak '+wins+' · +'+sc+' points'); ln('The next win in a row pays '+Math.round((wins+1)*100*V.m)+'.'); }
      else if(w=='O')ln(lostStreak>0?'Your streak of '+lostStreak+' is over.':'No streak yet. Try again.');
      else ln('A draw pays '+sc+' and keeps your streak of '+wins+'.'); }
      news.forEach(t=>{ const d=ln(t); d.style.color='#8A5A00'; d.dataset.gp='ttt-news'; });
      { const d=ln(tro?cupLine():medLine(mode)); d.style.fontSize='11.5px'; d.style.opacity='.8'; d.dataset.gp='ttt-medline'; }
      const nb=btn(res?'New match':'Next round',next); nb.style.padding='8px 18px'; nb.style.fontSize='15px'; nb.style.border='2px solid '+INK; nb.dataset.gp='ttt-next';
      const hb=el('button',{fontFamily:A.font,fontWeight:700,fontSize:'12.5px',padding:'5px 12px',borderRadius:'999px',border:'2px solid '+INK,background:PAPER,color:C.forest,cursor:'pointer'},'How to play'); hb.onclick=()=>{ hb.blur(); openHelp(); };
      right.append(nb,hb); if(!TOUCH)right.appendChild(el('div',{fontSize:'10px',opacity:.7},'Space or Enter: next'));
      ov.appendChild(card); b.appendChild(ov); deco(); };
    function next(){ if(!ov||performance.now()<overT)return; start(); }
    const cpu=()=>{ busy=true; say('The CPU is thinking');
      if(stones){ later(()=>{ const m=aiS(s,'O'); if(m&&!s[m[1]]){ if(m[0]>=0)slide(m[0],m[1],'O'); else put(m[1],'O',1); lastO=m[1]; } turns++; A.sfx('flip'); busy=false; deco(); const w2=winS(); if(w2)return end(w2); sayS(); },450); return; }
      later(()=>{ const m=ai(s); if(m>=0&&!s[m]){ put(m,'O',1); lastO=m; } A.sfx('flip'); busy=false; say(tro?tMove():'Your move · streak '+wins); deco(); const w2=winner(s); if(w2)end(w2); },350); };
    const learn=!!(A.edu&&A.edu.on);
    const doneS=()=>{ turns++; A.sfx('blip'); A.tone(620,.07,'triangle',.04); deco(); const w=winS(); if(w)return end(w); cpu(); };
    function playS(i){ if(busy||over)return; const nx=cnt('X'), no=()=>A.tone(180,.06,'square',.03);
      if(nx<3){ if(s[i])return no(); put(i,'X',1); return doneS(); }
      if(s[i]=='X'){ sel=sel==i?-1:i; A.sfx('blip'); deco(); sayS(); return; }
      if(s[i]=='O')return no();
      if(sel<0){ no(); say('Pick one of your marks first'); return; }
      const f0=sel; sel=-1; slide(f0,i,'X'); doneS(); }
    function play(i){ if(stones)return playS(i); if(duo)return playD(i); if(busy||over||quizUp||s[i]||winner(s))return; armed=null; if(learn&&!tro) return quiz(i); doPlay(i); }
    function quiz(i){ busy=true; quizUp=true; const p=A.problem(); const o=el('div',{position:'absolute',inset:0,background:'rgba(1,86,64,.94)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'14px',zIndex:5,color:'#fff',textAlign:'center',padding:'20px',boxSizing:'border-box'}); o.dataset.gp='ttt-quiz';
      o.append(el('div',{fontSize:'13px',fontWeight:700,letterSpacing:'.1em',color:C.lime},'ANSWER TO CLAIM THE SQUARE'), el('div',{fontSize:'34px',fontWeight:700},A.qText(p)));
      const row=el('div',{display:'flex',gap:'10px',flexWrap:'wrap',justifyContent:'center'});
      p.choices.forEach(v=>{ const x=btn(String(v),()=>{ o.remove(); busy=false; quizUp=false; const ok=v===p.a; try{api.edu&&api.edu(ok);}catch(e){}
        if(ok){ doPlay(i); return; } A.sfx('bad'); cpu(); say('Not quite: '+A.solved(p)+'. The CPU moves.'); });
        x.style.minWidth='84px'; x.style.fontSize='22px'; row.appendChild(x); });
      o.appendChild(row); b.appendChild(o); }
    function doPlay(i){ if(s[i])return; put(i,'X',1); A.sfx('blip'); A.tone(620,.07,'triangle',.04); const w=winner(s); if(w)return end(w); cpu(); }
    // ---- How to play: rules, records, marks to earn ----
    const closeHelp=()=>{ if(helpEl){ helpEl.remove(); helpEl=null; } kbFoc=false; };
    // 44k: the card by keyboard. Tab and Shift+Tab walk the buttons marked live (a red ring), Enter or Space presses the one in the ring.
    const liv=(x,id)=>{ x.dataset.live=id; return x; };
    const ringFix=()=>{ if(!helpEl)return; helpEl.querySelectorAll('[data-live]').forEach(x=>{ const on=kbFoc&&x.dataset.live==focId; x.style.outline=on?'3px solid '+RED:'none'; x.style.outlineOffset='1.5px'; x.dataset.foc=on?1:0; }); };
    const cardKey=e=>{ if(!helpEl)return; const k=e.key.length==1?e.key.toLowerCase():e.key;
      if(k=='Tab'){ e.preventDefault(); const L=[...helpEl.querySelectorAll('[data-live]')]; if(!L.length)return; let i=L.findIndex(x=>x.dataset.live==focId); if(!kbFoc)i=e.shiftKey?0:-1; i=(i+(e.shiftKey?-1:1)+L.length)%L.length; focId=L[i].dataset.live; kbFoc=true; ringFix(); return; }
      if(k=='Escape'){ e.preventDefault(); closeHelp(); return; }
      if(k=='h'){ if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ e.preventDefault(); closeHelp(); } return; }
      if(k=='Enter'||k==' '){ e.preventDefault(); if(e.repeat)return; const x=kbFoc&&[...helpEl.querySelectorAll('[data-live]')].find(z=>z.dataset.live==focId); if(x){ x.click(); ringFix(); } else closeHelp(); } };
    const openHelp=(pg,keep)=>{ if(helpEl||quizUp)return; helpPage=pg==1||pg==2||pg==3||pg==4||pg==5?pg:(stones?2:duo?3:tro?5:1); if(!keep)kbFoc=false;
      helpEl=el('div',{position:'absolute',inset:0,background:'rgba(1,60,45,.6)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:9}); helpEl.dataset.gp='ttt-card'; helpEl.onclick=closeHelp;
      const card=el('div',{background:PAPER,border:'3px solid '+INK,borderRadius:'16px',padding:'7px 14px 8px',width:'456px',maxHeight:'470px',boxSizing:'border-box',overflowY:'auto',color:C.forest,textAlign:'left'}); card.onclick=e=>e.stopPropagation(); card.addEventListener('pointerdown',()=>{ if(kbFoc){ kbFoc=false; ringFix(); } }); helpEl.appendChild(card);
      const hd=el('div',{display:'flex',alignItems:'center',justifyContent:'center',gap:'8px',margin:'0 0 4px'}); card.appendChild(hd);
      hd.style.gap='5px'; hd.dataset.gp='ttt-hd'; hd.style.gap='4px'; hd.style.gap='2.5px'; hd.appendChild(el('div',{fontSize:'13px',fontWeight:700,whiteSpace:'nowrap'},'How to play'));
      [[1,'Tic-Tac-Toe'],[2,'Three Stones'],[3,'Two Players'],[4,'Medals'],[5,'Trophy']].forEach(([n2,t2])=>{ const on=helpPage==n2, x=el('button',{fontFamily:A.font,fontWeight:700,fontSize:'11px',padding:'3px 4.5px',borderRadius:'999px',border:'2px solid '+INK,background:on?C.forest:PAPER,color:on?'#fff':C.forest,cursor:'pointer',whiteSpace:'nowrap'},t2); x.dataset.tab=n2; x.dataset.on=on?1:0; liv(x,'tab'+n2); x.onclick=()=>{ x.blur(); if(on)return; const kf=kbFoc; closeHelp(); kbFoc=kf; A.sfx('blip'); openHelp(n2,1); }; hd.appendChild(x); });
      const line=(h,t)=>{ const d=el('div',{fontSize:'12px',lineHeight:1.28,margin:'0 0 3px'}); d.append(el('b',{},h+' '),document.createTextNode(t)); card.appendChild(d); return d; };
      const goAsk=(go,fn)=>{ go.onclick=()=>{ go.blur(); if(liveT()&&!(armed=='C'&&performance.now()<armT)){ const T=performance.now()+4000, t0=go.dataset.t0||go.textContent; go.dataset.t0=t0; armed='C'; armT=T; go.textContent=TAPW+' again: the match is dropped'; go.dataset.ask=1; A.sfx('blip'); later(()=>{ if(armed==='C'&&armT===T){ armed=null; go.textContent=t0; go.dataset.ask=0; } },4000); return; } armed=null; closeHelp(); fn(); }; };   // 50o: Three Stones or Two Players picked in the card while a match runs
      const okBtn=()=>{ const gb=btn('Got it',closeHelp); gb.style.padding='6px 22px'; gb.style.fontSize='14px'; gb.style.display='block'; gb.style.margin='0 auto'; gb.style.border='2px solid '+INK; gb.dataset.gp='ttt-ok'; liv(gb,'ok'); card.appendChild(gb); };
      if(helpPage==5){   // 48f: the Trophy Match page
        const pic=el('div',{display:'flex',justifyContent:'center',alignItems:'center',gap:'10px',margin:'4px 0 6px',fontSize:'12px',fontWeight:700}); pic.dataset.gp='ttt-tpic';
        const pips=(cap,nw)=>{ const w=el('div',{textAlign:'center',fontSize:'10px',lineHeight:1.2}); w.innerHTML=cap+'<div style="display:flex;justify-content:center;gap:3px;margin-top:3px">'+[0,1,2].map(q=>'<div style="width:13px;height:13px;box-sizing:border-box;border-radius:50%;'+(q<nw?'background:'+GOLD+';border:2px solid '+INK:'border:2px solid rgba(43,42,38,.32)')+'"></div>').join('')+'</div>'; return w; };
        const cp=el('div',{width:'54px',height:'54px'}); cp.innerHTML=cupArt(1); pic.append(pips('YOU',2),cp,pips('CPU',1)); card.appendChild(pic);
        line('Goal.','A match against the CPU on the board picked on top. Every round is one game of Tic-Tac-Toe. The first to win '+TWIN+' rounds takes the cup.');
        line('Turns.','You go first in round 1, the CPU in round 2, and so on. When the CPU goes first you have to defend. A draw is a round for nobody. After '+TMAXR+' rounds the one with more wins takes the cup; if it is even, the match is drawn.');
        line('Controls.',TOUCH?'Tap an empty square. Leave match is under the board (the game asks twice).':'Click an empty square, or use the arrows or W A S D and Space or Enter. Leave match is under the board (the game asks twice).');
        line('Points.','Just for fun: no points, no tickets, no Hint, no Learning question, and a match is not saved when you leave. Your Tic-Tac-Toe streak waits, but going in from the middle of a round starts it over (the game asks twice).');
        const r5=line('On this device:','matches '+(REC.tg||0)+' \u00b7 cups won '+(REC.tw||0)+' \u00b7 lost '+(REC.tl||0)+' \u00b7 drawn '+(REC.td||0)+'.'); r5.dataset.gp='ttt-trec'; r5.style.margin='6px 0 3px';
        // 50o: the cup shelf
        { const ct=cupT(), row=el('div',{display:'flex',alignItems:'center',gap:'10px',margin:'5px 0 4px'}); row.dataset.gp='ttt-shelf'; row.dataset.tier=ct; card.appendChild(row);
          const sh=el('div',{flex:'none',width:'168px'}), cr=el('div',{display:'flex',justifyContent:'space-around',alignItems:'flex-end',padding:'0 8px'}); sh.appendChild(cr);
          CUPS.forEach((q,j)=>{ const c=el('div',{width:'38px',height:'38px',marginBottom:'-3px'}); c.dataset.cup=j+1; c.dataset.got=ct>j?1:0; c.innerHTML=cupArt(ct>j,MCOL[j+1]); cr.appendChild(c); });
          sh.appendChild(el('div',{height:'9px',boxSizing:'border-box',background:'#9A6B3F',backgroundImage:'repeating-linear-gradient(90deg,rgba(0,0,0,.08) 0 3px,transparent 3px 17px)',border:'2.5px solid '+INK,borderRadius:'4px',boxShadow:'0 3px 0 rgba(43,42,38,.25)'})); row.appendChild(sh);
          const tx=el('div',{flex:'1',fontSize:'12px',lineHeight:1.3}); tx.innerHTML='<b>Cup shelf.</b> A bronze cup for '+CUPS[0]+' cup won, a silver one for '+CUPS[1]+', a gold one for '+CUPS[2]+'. '+(ct>=3?'Your shelf is full.':'Next: '+MNAME[ct+1].toLowerCase()+' at '+CUPS[ct]+'.'); row.appendChild(tx); }
        const rb=LOOKS.find(l=>l.k=='ribbon'), okR=earned(rb), fe=LOOKS.find(l=>l.k=='feather'), okF=earned(fe);
        const rr=el('div',{display:'flex',alignItems:'center',gap:'6px',margin:'5px 0 7px'}); card.appendChild(rr);
        const rt=el('div',{flex:'1',fontSize:'12px',lineHeight:1.3}); rt.innerHTML='<b>Marks.</b> '+(okR?'You have earned the Ribbons marks. Pick them here; the other marks are on the Tic-Tac-Toe page.':'Win '+rb.need+' cups to earn the Ribbons marks.')+' '+(okF?'The Feathers are yours too.':fe.need+' cups earn the Feathers.'); rr.appendChild(rt);
        [[rb,'ttt-ribbon'],[fe,'ttt-feather']].forEach(([l,gp])=>{ const okL=earned(l), onL=lookNow().k==l.k;
          const rx=el('button',{flex:'none',width:'76px',fontFamily:A.font,fontSize:'10.5px',fontWeight:700,padding:'4px 2px 3px',borderRadius:'10px',border:(onL?'3px':'2px')+' solid '+(onL?'#B8860B':INK),background:onL?'#FFF3C4':PAPER,color:C.forest,cursor:okL?'pointer':'default',opacity:okL?1:.5,lineHeight:1.2}); rx.dataset.gp=gp; rx.dataset.have=okL?1:0; rx.dataset.on=onL?1:0;
          rx.innerHTML='<div style="display:flex;justify-content:center;gap:4px;margin:0 0 2px"><div style="width:28px;height:28px">'+svg(l.X)+'</div><div style="width:28px;height:28px">'+svg(l.O)+'</div></div>'+l.n+'<br><span style="font-weight:600;font-size:9.5px;white-space:nowrap">'+(okL?(onL?'In use':'Earned'):l.need+' cups')+'</span>'; if(okL)liv(rx,'look-'+l.k);
          rx.onclick=()=>{ rx.blur(); if(!okL){ A.sfx('bad'); return; } if(onL)return; REC.lk=l.k; recSave(); relook(); A.sfx('blip'); const kf=kbFoc; closeHelp(); kbFoc=kf; openHelp(5,1); }; rr.appendChild(rx); });
        if(!tOpen()&&!tro){ const lk=el('div',{fontSize:'12.5px',fontWeight:700,textAlign:'center',background:'#F1EAD6',border:'2px solid '+INK,borderRadius:'10px',padding:'5px 8px',margin:'6px 0 8px'}); lk.dataset.gp='ttt-tlock'; lk.innerHTML=lockArt+'Opens after '+NEED_T+' rounds of Tic-Tac-Toe on this device ('+(REC.g||0)+' so far).'; const row=el('div',{display:'flex',justifyContent:'center',alignItems:'center',gap:'8px',margin:'4px 0 0'}); card.appendChild(row); okBtn(); const gb=card.lastChild; gb.style.margin='0'; gb.style.flex='none'; lk.style.margin='0'; lk.style.flex='1'; lk.style.fontSize='12px'; row.append(lk,gb); }   // 50o: one row, so the page still fits with the shelf
        else { const go=liv(el('button',{margin:'0',fontFamily:A.font,fontWeight:700,fontSize:'13px',padding:'5px 16px',borderRadius:'999px',border:'2px solid '+INK,background:'#FFF3C4',color:C.forest,cursor:'pointer'},tro?'Leave the match':'Play a Trophy Match'),'go'); go.dataset.gp='ttt-tgo'; go.onclick=()=>{ go.blur(); closeHelp(); swapT(); }; const row=el('div',{display:'flex',justifyContent:'center',alignItems:'center',gap:'10px',margin:'7px 0 0'}); card.appendChild(row); okBtn(); const gb=card.lastChild; gb.style.margin='0'; row.append(go,gb); }
        b.appendChild(helpEl); ringFix(); return; }
      if(helpPage==4){   // 46c: the Medals page
        const intro=line('Medals.','Bronze, silver and gold in each of the three games. They are worked out from your records on this device, so rounds you played before count. Medals pay no points and no tickets.'); intro.style.margin='4px 0 6px';
        [['c','Tic-Tac-Toe','best streak (wins in a row, any board)'],['s','Three Stones','rounds won'],['d','Two Players','rounds finished']].forEach(([m,t2,what])=>{ const t=medT(m), L=medL(m), r=el('div',{display:'flex',alignItems:'center',gap:'6px',background:'#F1EAD6',border:'2px solid '+INK,borderRadius:'10px',padding:'4px 8px',margin:'0 0 5px'}); r.dataset.gp='ttt-med-'+m; r.dataset.medal=t; r.dataset.v=medV(m);
          const tx=el('div',{flex:'1',fontSize:'12px',lineHeight:1.3,minWidth:0}); tx.innerHTML='<b>'+t2+'</b> · '+what+': <b>'+medV(m)+'</b><br>'+medLine(m); r.appendChild(tx);
          [1,2,3].forEach(q=>{ const c=el('div',{flex:'none',width:'44px',textAlign:'center',fontSize:'10px',fontWeight:700,lineHeight:1.1,opacity:t>=q?1:.75}); c.dataset.tier=q; c.dataset.got=t>=q?1:0; c.innerHTML='<div style="width:34px;height:34px;margin:0 auto">'+medArt(t>=q?q:0)+'</div>'+L[q-1]; r.appendChild(c); }); card.appendChild(r); });
        const pts=medPts(), ac=LOOKS.find(l=>l.k=='acorn'), okA=earned(ac), onA=lookNow().k=='acorn';
        const ar=el('div',{display:'flex',alignItems:'center',gap:'8px',margin:'7px 0 8px'}); card.appendChild(ar);
        const at=el('div',{flex:'1',fontSize:'12px',lineHeight:1.3}); at.dataset.gp='ttt-pts'; at.dataset.pts=pts; at.innerHTML='<b>Medal points: '+pts+' of 9.</b> Bronze is 1, silver 2, gold 3. '+(okA?'You have earned the Acorns marks. Pick them here; the other marks are on the Tic-Tac-Toe page.':ac.need+' points earn the Acorns marks.'); ar.appendChild(at);
        const ax=el('button',{flex:'none',width:'86px',fontFamily:A.font,fontSize:'10.5px',fontWeight:700,padding:'4px 2px 3px',borderRadius:'10px',border:(onA?'3px':'2px')+' solid '+(onA?'#B8860B':INK),background:onA?'#FFF3C4':PAPER,color:C.forest,cursor:okA?'pointer':'default',opacity:okA?1:.5,lineHeight:1.2}); ax.dataset.gp='ttt-acorn'; ax.dataset.have=okA?1:0; ax.dataset.on=onA?1:0;
        ax.innerHTML='<div style="display:flex;justify-content:center;gap:4px;margin:0 0 2px"><div style="width:28px;height:28px">'+svg(ac.X)+'</div><div style="width:28px;height:28px">'+svg(ac.O)+'</div></div>Acorns<br><span style="font-weight:600;font-size:9.5px;white-space:nowrap">'+(okA?(onA?'In use':'Earned'):ac.need+' medal points')+'</span>'; if(okA)liv(ax,'look-acorn');
        ax.onclick=()=>{ ax.blur(); if(!okA){ A.sfx('bad'); return; } if(onA)return; REC.lk='acorn'; recSave(); relook(); A.sfx('blip'); const kf=kbFoc; closeHelp(); kbFoc=kf; openHelp(4,1); }; ar.appendChild(ax);
        okBtn(); b.appendChild(helpEl); ringFix(); return; }
      if(helpPage==3){ card.style.fontSize='13px';
        const pic=el('div',{display:'flex',justifyContent:'center',alignItems:'center',gap:'12px',margin:'4px 0 8px',fontSize:'12px',fontWeight:700}); pic.dataset.gp='ttt-dpic';
        const badge=(p,cap)=>{ const w=el('div',{width:'62px',boxSizing:'border-box',background:PAPER,border:'2.5px solid '+INK,borderRadius:'11px',padding:'4px 2px 3px',textAlign:'center',fontSize:'10px',fontWeight:700,lineHeight:1.2,boxShadow:p=='X'?'0 0 0 3.5px '+GOLD:'none'}); w.innerHTML='<div>PLAYER</div><div style="width:34px;height:34px;margin:3px auto 2px">'+svg(p=='X'?lookNow().X:lookNow().O)+'</div><div style="font-size:9px;opacity:'+(p=='X'?1:.25)+'">YOUR TURN</div>'; return w; };
        pic.append(badge('X'),document.createTextNode('and'),badge('O')); card.appendChild(pic);
        line('Goal.','Two people share this screen: one is X, the other is O. Take turns putting a mark on an empty square. The board picked on top decides who wins (on Mis\u00e8re whoever makes the row loses).');
        line('Turns.','X goes first in the first round, then you take turns going first. The panel with the gold edge shows whose turn it is. Its number is the rounds that player has won in this match.');
        line('Controls.',TOUCH?'Both players tap the same board.':'Both players click the same board, or share the arrows or W A S D and Space or Enter.');
        line('Points.','Just for fun: no points, no tickets, no Hint, no Learning question, and a round is not saved. Your Tic-Tac-Toe streak waits, but going in from the middle of a round, or picking another board, starts it over (the game asks twice).');
        const r3=line('On this device:','rounds '+(REC.dg||0)+' · X won '+(REC.dx||0)+' · O won '+(REC.do||0)+' · draws '+(REC.dd||0)+'.'); r3.dataset.gp='ttt-drec'; r3.style.margin='6px 0 3px';
        const lf=LOOKS[5]; line('Marks.',earned(lf)?'You have earned the Leaves marks. Pick them on the Tic-Tac-Toe page.':'Finish '+lf.need+' rounds for two players to earn the Leaves marks.');
        if(!dOpen()&&!duo){ const lk=el('div',{fontSize:'12.5px',fontWeight:700,textAlign:'center',background:'#F1EAD6',border:'2px solid '+INK,borderRadius:'10px',padding:'5px 8px',margin:'6px 0 8px'}); lk.dataset.gp='ttt-dlock'; lk.innerHTML=lockArt+'Opens after '+NEED_D+' rounds of Tic-Tac-Toe on this device ('+(REC.g||0)+' so far).'; card.appendChild(lk); okBtn(); }
        else { const go=liv(el('button',{margin:'0',fontFamily:A.font,fontWeight:700,fontSize:'13px',padding:'5px 16px',borderRadius:'999px',border:'2px solid '+INK,background:'#E8D9B5',color:C.forest,cursor:'pointer'},duo?'Back to one player':'Play with two players'),'go'); go.dataset.gp='ttt-dgo'; goAsk(go,swapD); const row=el('div',{display:'flex',justifyContent:'center',alignItems:'center',gap:'10px',margin:'7px 0 0'}); card.appendChild(row); okBtn(); const gb=card.lastChild; gb.style.margin='0'; row.append(go,gb); }
        b.appendChild(helpEl); ringFix(); return; }
      if(helpPage==2){ card.style.fontSize='13px';
        const bd=el('div',{display:'flex',justifyContent:'center',gap:'10px',margin:'4px 0 8px'}); bd.dataset.gp='ttt-spic';
        const mini=(arr,cap)=>{ const w=el('div',{textAlign:'center',fontSize:'11px',fontWeight:700}), g=el('div',{display:'grid',gridTemplateColumns:'repeat(3,22px)',gridTemplateRows:'repeat(3,22px)',gap:'3px',background:'#5E7F82',border:'2.5px solid '+INK,borderRadius:'9px',padding:'5px',margin:'0 0 3px'});
          arr.forEach(p=>{ const c=el('div',{background:p=='x'?'#FFF3C4':PAPER,border:'2px solid '+(p=='x'?'#B8860B':INK),borderRadius:'5px',boxSizing:'border-box',padding:'1px'}); if(p)c.innerHTML=svg(p=='O'?lookNow().O:lookNow().X); g.appendChild(c); }); w.append(g,document.createTextNode(cap)); bd.appendChild(w); };
        mini(['X','O','','','X','O','x','',''],'1. Pick one of your marks'); mini(['X','O','','','X','O','','','X'],'2. Put it on an empty square'); card.appendChild(bd);
        line('Goal.','You and the CPU get 3 marks each. Take turns putting them down. When all 3 of yours are on the board, every turn you pick up one of your own marks and put it on any empty square. The first 3 in a row wins.');
        line('Turns.','You and the CPU take turns going first. If nobody has 3 in a row after '+SMAX+' turns, the round is a draw.');
        line('Controls.',TOUCH?'Tap one of your marks (it gets a gold edge), then tap an empty square. Tap the mark again to let go of it.':'Click one of your marks (it gets a gold edge), then an empty square. Or move the gold frame with the arrows or W A S D and press Space or Enter. Pick the mark again to let go of it.');
        line('Points.','Just for fun: it pays no points and no tickets, and a round is not saved when you leave. It keeps its own wins and streak. Going in from the middle of a Tic-Tac-Toe round drops that round and its streak (the game asks twice).');
        const r2=line('On this device:','wins '+(REC.sw||0)+' · draws '+(REC.sd||0)+' · losses '+(REC.sl||0)+' · rounds '+(REC.sg||0)+' · best streak '+Math.max(REC.sb||0,sWins)+'.'); r2.dataset.gp='ttt-srec'; r2.style.margin='6px 0 3px';
        const pl=LOOKS[4]; line('Marks.',earned(pl)?'You have earned the Pebbles marks. Pick them on the Tic-Tac-Toe page.':'Win '+pl.need+' rounds of Three Stones to earn the Pebbles marks.');
        if(!sOpen()&&!stones){ const lk=el('div',{fontSize:'12.5px',fontWeight:700,textAlign:'center',background:'#F1EAD6',border:'2px solid '+INK,borderRadius:'10px',padding:'5px 8px',margin:'6px 0 8px'}); lk.dataset.gp='ttt-slock'; lk.innerHTML=lockArt+'Opens after '+NEED_S+' rounds of Tic-Tac-Toe on this device ('+(REC.g||0)+' so far).'; card.appendChild(lk); }
        else { const go=el('button',{margin:'0',fontFamily:A.font,fontWeight:700,fontSize:'13px',padding:'5px 16px',borderRadius:'999px',border:'2px solid '+INK,background:'#CFE0DF',color:C.forest,cursor:'pointer'},stones?'Back to Tic-Tac-Toe':'Play Three Stones'); go.dataset.gp='ttt-sgo'; liv(go,'go'); goAsk(go,swap); const row=el('div',{display:'flex',justifyContent:'center',alignItems:'center',gap:'10px',margin:'7px 0 0'}); card.appendChild(row); okBtn(); const gb=card.lastChild; gb.style.margin='0'; row.append(go,gb); b.appendChild(helpEl); ringFix(); return; }
        okBtn(); b.appendChild(helpEl); ringFix(); return; }
      line('Goal.','You are X and you move first. Get 3 of your marks in a row: across, down or corner to corner. If the board fills up first, it is a draw.');
      line('Points.','A win pays 100 times your streak (wins in a row). A draw pays 50 and keeps the streak. A loss pays nothing and ends the streak.');
      line('Boards.','Mis\u00e8re turns it around: whoever makes 3 in a row loses (pays x1.5). 4 by 4 needs 4 in a row (x2). 5 by 5 needs 4 in a row (x3). They open in the Upgrade Workshop. A new board starts your streak over, so the game asks twice.');
      line('Controls.',TOUCH?'Tap an empty square. The gold edge shows where the CPU just moved.':'Click an empty square, or move the gold frame with the arrows or W A S D and press Space or Enter. The gold edge shows where the CPU just moved.');
      line('Tip.','Two threats at once cannot both be blocked. The Hint button shows a strong move.');
      if(learn)line('Learning.','Answer a question to claim your square. A wrong answer gives the CPU the turn.');
      const r1=line('On this device:','wins '+(REC.w||0)+' · draws '+(REC.d||0)+' · losses '+(REC.l||0)+' · rounds '+(REC.g||0)+' · best streak '+Math.max(REC.bs||0,wins)+'. By board (W won, D draw, L lost):'); r1.dataset.gp='ttt-recs'; r1.style.margin='6px 0 3px';
      const tb=el('div',{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'4px',fontSize:'11px',lineHeight:1.25,margin:'0 0 6px',textAlign:'center'}); tb.dataset.gp='ttt-table';
      Object.entries(VARS).forEach(([id,v])=>{ const q=REC.v[id]||{}; const d=el('div',{border:'1.5px solid '+INK,borderRadius:'8px',padding:'2px 2px',background:'#F1EAD6'}); d.innerHTML='<b>'+v.t+'</b><br>W <span data-rec="'+id+'-w">'+(q.w||0)+'</span> · D '+(q.d||0)+' · L '+(q.l||0); tb.appendChild(d); }); card.appendChild(tb);
      card.appendChild(el('div',{fontSize:'12px',fontWeight:700,margin:'0 0 3px'},'Marks. Win rounds to earn new ones, then pick one here.'));
      const sr=el('div',{display:'flex',gap:'4px',margin:'0 0 8px'}); card.appendChild(sr);
      const paint=()=>{ sr.innerHTML=''; LOOKS.filter(l=>l.m!=3&&l.m!=4).forEach(l=>{ const ok=earned(l), on=lookNow().k==l.k; const x=el('button',{flex:'1',fontFamily:A.font,fontSize:'10.5px',fontWeight:700,padding:'4px 2px 3px',borderRadius:'10px',border:(on?'3px':'2px')+' solid '+(on?'#B8860B':INK),background:on?'#FFF3C4':PAPER,color:C.forest,cursor:ok?'pointer':'default',opacity:ok?1:.5,lineHeight:1.2});
          x.dataset.look=l.k; x.dataset.have=ok?1:0; x.dataset.on=on?1:0; x.innerHTML='<div style="display:flex;justify-content:center;gap:4px;margin:0 0 2px"><div style="width:25px;height:25px">'+svg(l.X)+'</div><div style="width:25px;height:25px">'+svg(l.O)+'</div></div>'+l.n+'<br><span style="font-weight:600;font-size:9.5px;white-space:nowrap">'+(ok?(on?'In use':'Earned'):l.need+(l.m==2?' duo rounds':l.m?' Stones wins':' wins'))+'</span>'; if(ok)liv(x,'look-'+l.k);
          x.onclick=()=>{ x.blur(); if(!ok){ A.sfx('bad'); return; } REC.lk=l.k; recSave(); relook(); A.sfx('blip'); paint(); ringFix(); }; sr.appendChild(x); }); }; paint();
      okBtn();
      b.appendChild(helpEl); ringFix(); };
    const key=e=>{ if(e.ctrlKey||e.metaKey||e.altKey)return false; const k=e.key.length==1?e.key.toLowerCase():e.key;
      if(k=='h'){ if(e.repeat||quizUp)return false; e.preventDefault(); openHelp(); return; }   // 44k: H opens the card (a key inside this game only)
      if(ov){ if(k==' '||k=='Enter'){ e.preventDefault(); if(!e.repeat)next(); return; } return false; }
      if(quizUp)return false;
      const d={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0],a:[0,-1],d:[0,1],w:[-1,0],s:[1,0]}[k];
      if(d){ kb=true; const r=Math.max(0,Math.min(n-1,(kc/n|0)+d[0])), c=Math.max(0,Math.min(n-1,kc%n+d[1])); kc=r*n+c; deco(); return; }
      if(k==' '||k=='Enter'){ e.preventDefault(); if(e.repeat)return; kb=true; deco(); if(!stones&&s[kc]&&!busy&&!over){ A.tone(180,.06,'square',.03); return; } play(kc); return; }
      return false; };
    G={key,closeHelp,openHelp,swap,swapD,swapT,cardKey,dbg:()=>({CUPS,cupT:cupT(),tPoint:tPoint(),TAPW,tY,tC,tR,tFirst,tDone,tOpen:tOpen(),NEED_T,TWIN,TMAXR,armed,MT,MS,MD,med:{c:medT('c'),s:medT('s'),d:medT('d')},medPts:medPts(),newMed,medLine:medLine(mode),turn,dX,dO,dFirst,dOpen:dOpen(),NEED_D,kbFoc,foc:focId,mode,sel,turns,sWins,sFirst,helpPage,sOpen:sOpen(),NEED_S,SMAX,vid,n,k:V.k,s:s.slice(),wins,busy,over,quiz:quizUp,kc,kb,end:!!ov,help:!!helpEl,rec:REC,look:lookNow().k,lastO}),
      set:(arr,w,o)=>{ if(over||ov)return false; stopAll(); busy=false; lastO=-1; sel=-1; if(w!=null)wins=w; if(o){ if(o.turns!=null)turns=o.turns; if(o.sWins!=null)sWins=o.sWins; if(o.turn)turn=o.turn; if(o.tY!=null)tY=o.tY; if(o.tC!=null)tC=o.tC; if(o.tR!=null)tR=o.tR; } arr.forEach((p,i)=>{ s[i]=null; ms[i].innerHTML=''; cs[i].style.cursor='pointer'; if(p)put(i,p); }); recLine(); if(stones)sayS(); else if(duo)sayD(); else say(tro?tMove():'Your move · streak '+wins); deco(); return true; }};
    deco();
    if(RS){ const nx=s.filter(v=>v=='X').length, no=s.filter(v=>v=='O').length; if(nx>no)cpu(); else say('Your move · streak '+wins); }
    if(stones){ if(sFirst=='O')cpu(); else sayS(); }
    if(tro&&tPoint()){   // 50o: a round that can decide the match says so
      const bn=el('div',{position:'absolute',left:'50%',top:'30px',transform:'translateX(-50%)',background:PAPER,border:'3px solid '+INK,borderRadius:'999px',padding:'4px 16px',fontSize:'15px',fontWeight:700,whiteSpace:'nowrap',color:C.forest,boxShadow:'0 4px 0 rgba(43,42,38,.3)',zIndex:6,pointerEvents:'none'},'CUP POINT'); bn.dataset.gp='ttt-cpban'; b.appendChild(bn); A.tone(784,.1,'triangle',.04); A.tone(988,.14,'triangle',.04,.1);
      if(!A.lowFx&&bn.animate)bn.animate([{transform:'translateX(-50%) scale(.5)',opacity:0},{transform:'translateX(-50%) scale(1.08)',opacity:1},{transform:'translateX(-50%) scale(1)',opacity:1}],{duration:280,easing:'ease-out'});
      later(()=>bn.remove(),1600); }
    if(tro&&tFirst=='O')cpu();   // 48f: the CPU opens every second round of a Trophy Match
  };
  const offK=A.keys(e=>{ if(helpEl||!G)return false; return G.key(e); });
  const kd=e=>{ if(!helpEl)return; e.stopPropagation(); e.stopImmediatePropagation(); G.cardKey(e); };
  window.addEventListener('keydown',kd,true);
  A._dbg=A._dbg||{}; A._dbg.ttt=()=>Object.assign(G.dbg(),{set:G.set,swap:G.swap,swapD:G.swapD,swapT:G.swapT,openHelp:G.openHelp,recPut:o=>{ Object.assign(REC,o); recSave(); }});
  start(api.resume);
  return ()=>{ dead=true; stopAll(); offK(); window.removeEventListener('keydown',kd,true); if(A._dbg)delete A._dbg.ttt; };
}});
})();
