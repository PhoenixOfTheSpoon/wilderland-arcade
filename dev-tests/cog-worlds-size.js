// 33z (after C4): MEASURING ONLY, for MORNING-REPORT question 16. What would the eight Part D worlds (smaller maps: about half of the 44 x 26 grid
// buildable, Jonah's pick) add to the cloud save in the worst case the other size tests use (every buildable tile holds a random machine or a belt
// with random things on it; random packs far worse than a real factory)? The cloud save must stay under 900,000 characters after gzip + base64.
// Nothing in the game reads this file. Run: node dev-tests/cog-worlds-size.js
const zlib = require('zlib');
global.window = {WLCogX:{K:{}}}; require('../cog-custom.js'); const CU = window.WLCogX.cust;
const items=['iron_ore','copper_ore','coal','iron_plate','copper_plate','gear','wire','clock','tin_ore','silver_ore','sand','wood','stone','clay','cobalt_ore','salt','kelp','rope','sulfur','obsidian','glass','circuit','brick','plank'];
const mach=['gath','smelt','press','wire','asm','furnace','blend','lathe','glass','circuit','grand','kiln','saw','filt','sort','split','funnel','chest','tunnel','boiler'];
let s=12345;const R=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;};const pick=a=>a[Math.floor(R()*a.length)];
function map(share){const b={};for(let y=0;y<26;y++)for(let x=0;x<44;x++){if(R()>=share)continue;const k=y*44+x;if(R()<.7){const n=1+Math.floor(R()*2);b[k]={t:'belt',x,y,d:Math.floor(R()*4),items:Array.from({length:n},()=>({k:pick(items),p:R(),e:[1,0],f:Math.floor(R()*4)})),inb:{},out:[],p:0,mk:1+Math.floor(R()*3),sk:'base'};}
 else{const inb={};for(let i=0;i<3;i++)inb[pick(items)]=Math.floor(R()*8);b[k]={t:pick(mach),x,y,d:Math.floor(R()*4),items:[],inb,out:Array.from({length:Math.floor(R()*8)},()=>pick(items)),p:R()*3,mk:1+Math.floor(R()*5),rc:Math.floor(R()*3),wear:R()*2700,io:{n:'i',e:'o',s:'x',w:'o'},sk:'base'};}}
 const dug={};for(let i=0;i<200*share;i++)dug[Math.floor(R()*1144)]=1;return {b,plots:['a','b','c','d'],dug,dugN:200,dep:Array.from({length:20},()=>[Math.floor(R()*44),Math.floor(R()*26),pick(items)]),rate:55.68,store:Object.fromEntries(items.map(i=>[i,Math.floor(R()*500)]))};}
function design(i){const cells=[];for(let y=0;y<26;y++)for(let x=0;x<44;x++){if(R()<.7){const c={dx:x,dy:y,t:'belt',d:Math.floor(R()*4),sk:'base'};const mk=1+Math.floor(R()*3);if(mk>1)c.mk=mk;cells.push(c);}
 else{const c={dx:x,dy:y,t:pick(mach),d:Math.floor(R()*4),rc:Math.floor(R()*3),os:{[pick(items)]:[Math.floor(R()*4)]},io:{n:pick(['i','o','x']),e:pick(['i','o','x']),s:pick(['i','o','x']),w:pick(['i','o','x'])},f:[pick(items),pick(items)],sk:'base'};const mk=1+Math.floor(R()*5);if(mk>1)c.mk=mk;cells.push(c);}}
 let ground='';for(let k=0;k<1144;k++)ground+=Math.floor(R()*6);return {n:'Custom design number '+i,w:44,h:26,c:CU.enc(cells,44),ground,nodes:Array.from({length:40},()=>[Math.floor(R()*44),Math.floor(R()*26),pick(items)]),all:1,from:'home',at:1797300000000+i};}
const rawOf=d=>d.c.length+d.ground.length+JSON.stringify(d.nodes).length;
const designs=()=>{const o={};let raw=0;for(let i=1;i<=CU.MAX;i++){const d=design(i);if(raw+rawOf(d)>CU.RAW_MAX)break;raw+=rawOf(d);o['c'+i]=d;}return o;};
const z=o=>zlib.gzipSync(JSON.stringify(o)).toString('base64').length;
const fac=(worlds,withDesigns)=>{const g={v:1,gw:44,...map(1),coins:1.58e6,made:{},sold:{},lv:{cur:'home',maps:{}}};['cold','sunk','ember','mesa','heart'].forEach(id=>g.lv.maps[id]=map(1));for(let i=0;i<worlds;i++)g.lv.maps['w'+i]=map(.5);if(withDesigns){g.cust=designs();g.custN=12;}return g;};
const LIMIT=900000, rows=[];
for(const w of [0,1,2,4,8]){const one=z(fac(w,false)), oneD=z(fac(w,true)), two=z({cog:fac(w,false),cog2:fac(w,false)}), twoD=z({cog:fac(w,true),cog2:fac(w,true)});rows.push([w,one,oneD,two,twoD]);
 console.log(w+' new world(s): one factory '+one+' · with 12 full designs '+oneD+' · two factories '+two+' · two factories, both with 12 full designs '+twoD+(twoD>LIMIT?'  OVER':'')+(two>LIMIT?'  (OVER even with no designs)':''));}
const per=Math.round((rows[4][1]-rows[0][1])/8);console.log('a completely full half-size world costs about '+per+' characters; the limit is '+LIMIT+'.');
