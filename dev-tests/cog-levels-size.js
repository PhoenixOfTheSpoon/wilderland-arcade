// 33e: save size with every Cog Hollow level fully built (worst case: all 44 x 26 tiles of six maps, random contents, which compress worse than a real factory).
// The cloud save must stay under 900,000 characters after gzip + base64 (firebase-sync.js). Run: node dev-tests/cog-levels-size.js
const zlib = require('zlib');
const items=['iron_ore','copper_ore','coal','iron_plate','copper_plate','gear','wire','clock','tin_ore','silver_ore','sand','wood','stone','clay','cobalt_ore','salt','kelp','rope','sulfur','obsidian','glass','circuit','brick','plank'];
const mach=['gath','smelt','press','wire','asm','furnace','blend','lathe','glass','circuit','grand','kiln','saw','filt','sort','split','funnel','chest','tunnel','boiler'];
let s=12345;const R=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;};const pick=a=>a[Math.floor(R()*a.length)];
function map(){const b={};for(let y=0;y<26;y++)for(let x=0;x<44;x++){const k=y*44+x;if(R()<.7){const n=1+Math.floor(R()*2);b[k]={t:'belt',x,y,d:Math.floor(R()*4),items:Array.from({length:n},()=>({k:pick(items),p:R(),e:[1,0],f:Math.floor(R()*4)})),inb:{},out:[],p:0,mk:1+Math.floor(R()*3),sk:'base'};}
 else{const inb={};for(let i=0;i<3;i++)inb[pick(items)]=Math.floor(R()*8);b[k]={t:pick(mach),x,y,d:Math.floor(R()*4),items:[],inb,out:Array.from({length:Math.floor(R()*8)},()=>pick(items)),p:R()*3,mk:1+Math.floor(R()*5),rc:Math.floor(R()*3),wear:R()*2700,io:{n:'i',e:'o',s:'x',w:'o'},sk:'base'};}}
 const dug={};for(let i=0;i<200;i++)dug[Math.floor(R()*1144)]=1;return {b,plots:['a','b','c','d'],dug,dugN:200,dep:Array.from({length:20},()=>[Math.floor(R()*44),Math.floor(R()*26),pick(items)]),rate:55.68,store:Object.fromEntries(items.map(i=>[i,Math.floor(R()*500)]))};}
const z=o=>zlib.gzipSync(JSON.stringify(o)).toString('base64').length;
const home=map();const G={v:1,gw:44,...home,coins:1.58e6,made:{},sold:{},lv:{cur:'home',maps:{}}};
console.log('1 map raw',JSON.stringify(G).length,'packed',z(G));
['cold','sunk','ember','mesa','heart'].forEach(id=>G.lv.maps[id]=map());
console.log('6 maps raw',JSON.stringify(G).length,'packed',z(G));
function G2(){s=999;const g={v:1,...map(),lv:{maps:{}}};['a','b','c','d','e'].forEach(id=>g.lv.maps[id]=map());return g;}
const one=z(G), two=z({cog:G,cog2:G2()}); const ok=(n,c,v)=>{console.log((c?'PASS ':'FAIL ')+n+' → '+v); if(!c) process.exitCode=1;};
ok('six full levels pack under 450,000 characters (half the limit)', one < 450000, one);
ok('six full levels plus a six-level "Other factory" pack under 800,000 (room for the rest of the profile)', two < 800000, two);
