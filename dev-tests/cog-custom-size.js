// 33o: save size with Custom designs (cog-custom.js). Worst case on top of dev-tests/cog-levels-size.js: six full 44 x 26 maps, PLUS 12 designs that are each a
// full 44 x 26 copy with random contents and settings (random compresses far worse than a real factory), and the same again in the "Other factory" (gdata.cog2).
// The cloud save must stay under 900,000 characters after gzip + base64 (firebase-sync.js). Run: node dev-tests/cog-custom-size.js
const zlib = require('zlib');
global.window = {WLCogX:{K:{}}}; require('../cog-custom.js'); const CU = window.WLCogX.cust;   // the game's own packer (enc) and its limits (MAX, RAW_MAX)
const items=['iron_ore','copper_ore','coal','iron_plate','copper_plate','gear','wire','clock','tin_ore','silver_ore','sand','wood','stone','clay','cobalt_ore','salt','kelp','rope','sulfur','obsidian','glass','circuit','brick','plank'];
const mach=['gath','smelt','press','wire','asm','furnace','blend','lathe','glass','circuit','grand','kiln','saw','filt','sort','split','funnel','chest','tunnel','boiler'];
let s=12345;const R=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;};const pick=a=>a[Math.floor(R()*a.length)];
function map(){const b={};for(let y=0;y<26;y++)for(let x=0;x<44;x++){const k=y*44+x;if(R()<.7){const n=1+Math.floor(R()*2);b[k]={t:'belt',x,y,d:Math.floor(R()*4),items:Array.from({length:n},()=>({k:pick(items),p:R(),e:[1,0],f:Math.floor(R()*4)})),inb:{},out:[],p:0,mk:1+Math.floor(R()*3),sk:'base'};}
 else{const inb={};for(let i=0;i<3;i++)inb[pick(items)]=Math.floor(R()*8);b[k]={t:pick(mach),x,y,d:Math.floor(R()*4),items:[],inb,out:Array.from({length:Math.floor(R()*8)},()=>pick(items)),p:R()*3,mk:1+Math.floor(R()*5),rc:Math.floor(R()*3),wear:R()*2700,io:{n:'i',e:'o',s:'x',w:'o'},sk:'base'};}}
 const dug={};for(let i=0;i<200;i++)dug[Math.floor(R()*1144)]=1;return {b,plots:['a','b','c','d'],dug,dugN:200,dep:Array.from({length:20},()=>[Math.floor(R()*44),Math.floor(R()*26),pick(items)]),rate:55.68,store:Object.fromEntries(items.map(i=>[i,Math.floor(R()*500)]))};}
// a design the way cog-custom.js stores one (enc): every tile built on, random machines with every setting, random ground, 40 patches
function design(i){const cells=[];for(let y=0;y<26;y++)for(let x=0;x<44;x++){if(R()<.7){const c={dx:x,dy:y,t:'belt',d:Math.floor(R()*4),sk:'base'};const mk=1+Math.floor(R()*3);if(mk>1)c.mk=mk;cells.push(c);}
 else{const c={dx:x,dy:y,t:pick(mach),d:Math.floor(R()*4),rc:Math.floor(R()*3),os:{[pick(items)]:[Math.floor(R()*4)]},io:{n:pick(['i','o','x']),e:pick(['i','o','x']),s:pick(['i','o','x']),w:pick(['i','o','x'])},f:[pick(items),pick(items)],sk:'base'};const mk=1+Math.floor(R()*5);if(mk>1)c.mk=mk;cells.push(c);}}
 let ground='';for(let k=0;k<1144;k++)ground+=Math.floor(R()*6);const d={n:'Custom design number '+i,w:44,h:26,c:CU.enc(cells,44),ground,nodes:Array.from({length:40},()=>[Math.floor(R()*44),Math.floor(R()*26),pick(items)]),all:1,from:'home',at:1797300000000+i};d._cells=cells;return d;}
// a factory as people build them: long lines of belt with the same machine every few tiles
function real(i){const cells=[];for(let y=0;y<26;y++){const m=pick(mach),dir=y%2?0:2;for(let x=0;x<44;x++)cells.push(x%6==3?{dx:x,dy:y,t:m,d:dir,rc:1,sk:'base',mk:3}:{dx:x,dy:y,t:'belt',d:dir,sk:'base',mk:2});}return {n:'Line '+i,w:44,h:26,c:CU.enc(cells,44),ground:'',nodes:[],all:1,from:'home',at:1797300000000+i};}
const rawOf=d=>d.c.length+d.ground.length+JSON.stringify(d.nodes).length;
// the game refuses a design once there are MAX of them or RAW_MAX characters in all: fill up to exactly that
const designs=mk=>{const o={};let raw=0,n=0;for(let i=1;i<=CU.MAX;i++){const d=mk(i);const cells=d._cells;delete d._cells;if(raw+rawOf(d)>CU.RAW_MAX)break;raw+=rawOf(d);o['c'+i]=d;n++;if(i==1&&cells){const back=CU.dec(d);ok('a full random design unpacks to exactly what was packed ('+cells.length+' buildings)',JSON.stringify(back.map(c=>[c.dx,c.dy,c.t,c.d,c.mk||1,c.rc,c.os,c.io,c.f,c.sk]))==JSON.stringify(cells.map(c=>[c.dx,c.dy,c.t,c.d,c.mk||1,c.rc,c.os,c.io,c.f,c.sk])),d.c.length+' characters');}}return {o,raw,n};};
const z=o=>zlib.gzipSync(JSON.stringify(o)).toString('base64').length;
const ok=(n,c,v)=>{console.log((c?'PASS ':'FAIL ')+n+' → '+v); if(!c) process.exitCode=1;};
const G={v:1,gw:44,...map(),coins:1.58e6,made:{},sold:{},lv:{cur:'home',maps:{}}};['cold','sunk','ember','mesa','heart'].forEach(id=>G.lv.maps[id]=map());
function G2(){s=999;const g={v:1,...map(),lv:{maps:{}}};['a','b','c','d','e'].forEach(id=>g.lv.maps[id]=map());return g;}
const g2=G2(); const base1=z(G), base2=z({cog:G,cog2:g2});
const D=designs(design), RL=designs(real); G.cust=D.o; G.custN=12; const with12=z(G), two=z({cog:G,cog2:g2}); g2.cust=designs(design).o; g2.custN=12; const both=z({cog:G,cog2:g2});
console.log('six maps', base1, '· six maps + Other factory', base2, '· worst-case designs the game accepts:', D.n, 'of', CU.MAX, '(' + D.raw + ' of ' + CU.RAW_MAX + ' characters)');
ok('12 full designs of a factory built in lines pack to under 10,000 characters in all', RL.n == 12 && z(RL.o) < 10000, z(RL.o));
ok('the worst the game accepts (full maps of random machines with every setting) adds under 110,000 characters', with12 - base1 < 110000, with12 - base1);
ok('six full levels plus those designs pack under 450,000 (half the limit)', with12 < 450000, with12);
ok('six full levels, those designs and a six-level "Other factory" pack under 800,000 (room for the rest of the profile)', two < 800000, two);
ok('the same with a full set of worst-case designs inside the "Other factory" too still packs under 900,000 (the hard limit)', both < 900000, both);
// 33r: Factory Boxes and measured rates on top of all that. Every design carries a measured rate (30 kinds out, 8 in, a jam note), and in every one of the
// twelve maps boxes stand where machines stood (first about 550 in all, then one tile in ten: about 1,350), each with 6 kinds waiting to go in, 4 sides picked and a full
// buffer (a box keeps no leftovers for each kind: cog-box.js works them out from its working time). No limit a level is Jonah's pick, so this is a generous case, not a hard ceiling.
{ const r2=v=>Math.round(v*100)/100, r5=v=>Math.round(v*1e5)/1e5; const rate=()=>{const o={},i={};for(let n=0;n<30;n++)o[pick(items)+(n>20?'_x'+n:'')]=r2(R()*900);for(let n=0;n<8;n++)i[pick(items)]=r2(R()*400);return {o,i,pw:r2(R()*800),j:3,jw:'Grand Assembler waiting for circuit board and steam engine',u:1,at:1797300000000};};
  const box=(x,y)=>{const inb={},os={};for(let n=0;n<6;n++)inb[pick(items)]=Math.floor(R()*40);for(let n=0;n<4;n++)os[pick(items)]=[Math.floor(R()*4)];
    return {t:'box',x,y,d:Math.floor(R()*4),items:[],inb,out:Array.from({length:6},()=>pick(items)),p:r5(R()*6000),cu:'c'+(1+Math.floor(R()*12)),spent:Math.floor(R()*5e6),os,fu:Math.round(R()*2e4)/1e4,rr:Math.floor(R()*4),sk:'base'};};
  const boxify=(m,share)=>{let n=0;for(const k in m.b){if(m.b[k].t!='box'&&R()<share){const b=m.b[k];m.b[k]=box(b.x,b.y);n++;}}return n;}; const all=share=>{let nb=0;for(const g of [G,g2]){nb+=boxify(g,share);for(const id in g.lv.maps)nb+=boxify(g.lv.maps[id],share);}return nb;};
  for(const g of [G,g2])for(const id in g.cust)g.cust[id].rate=rate(); const rates=z({cog:G,cog2:g2});
  let nb=all(.04); const some=z({cog:G,cog2:g2}), nSome=nb; nb+=all(.065); const many=z({cog:G,cog2:g2}), one=z({cog:G});
  console.log('measured rates on all 24 designs:', rates, '(was', both + ') ·', nSome, 'Factory Boxes over the twelve maps:', some, '·', nb, 'boxes:', many);
  ok('measured rates on every design add under 15,000 characters', rates - both < 15000, rates - both);
  ok('this factory alone (six full maps, 12 worst-case designs, a box on one tile in ten) packs under 500,000', one < 500000, one);
  ok('both factories with everything and about 550 Factory Boxes still pack under 900,000 (the hard limit)', some < 900000, some + ' with ' + nSome + ' boxes');
  console.log((many < 900000 ? 'INFO ' : 'OVER  ') + 'the same with ' + nb + ' boxes (one tile in ten of twelve FULL maps of random machines, on top of 24 full random designs): ' + many + ' of 900,000. A box costs about ' + Math.round((many - rates)/nb) + ' characters more than the machine it stands in for. See MORNING-REPORT question 7.'); }

// 33s: Areas (cog-areas.js): G.ar = {level:[[x, y, w, h, colour, name]]}. The most the game allows: 12 areas in each of the six levels of both factories, every name 20 random letters.
{ const before=z({cog:G,cog2:g2}), nm=()=>Array.from({length:20},()=>String.fromCharCode(97+Math.floor(R()*26))).join(''), ar=()=>Array.from({length:12},()=>[Math.floor(R()*30),Math.floor(R()*18),2+Math.floor(R()*12),2+Math.floor(R()*8),Math.floor(R()*8),nm()]);
  for(const g of [G,g2]){g.ar={};for(const id of ['home','cold','sunk','ember','mesa','heart'])g.ar[id]=ar();} const after=z({cog:G,cog2:g2});
  ok('the most areas the game allows (12 in each of 6 levels, in both factories, 20-letter random names) add under 6,000 characters to the cloud save', after - before < 6000, (after - before) + ' (' + Math.round((after - before)/144) + ' an area)'); }
