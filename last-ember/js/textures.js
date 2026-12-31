// STEP 1. PBR materials: every surface is generated on the GPU as albedo+height and normal+roughness+AO texture arrays.
import * as THREE from 'three';
import { U, pass, draw } from './core.js';
export const L = { rock: 0, grass: 1, snow: 2, sand: 3, dirt: 4, basalt: 5, brick: 6, plaster: 7, roof: 8, wood: 9, cobble: 10, scale: 11, bark: 12, gold: 13 };
const LAYERS = 14;
const BAKE = /* glsl */`
uniform float uL,uMode,uSize;
float hh(vec2 p,float per,float s){p=mod(p,per);vec3 q=fract(vec3(p.xyx+s*7.31)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 hv(vec2 p,float per,float s){return vec2(hh(p,per,s),hh(p,per,s+3.7));}
float n(vec2 p,float per,float s){p*=per;vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hh(i,per,s),hh(i+vec2(1,0),per,s),f.x),mix(hh(i+vec2(0,1),per,s),hh(i+vec2(1,1),per,s),f.x),f.y);}
float fbm(vec2 p,float per,float s){float a=.5,r=0.,t=0.;for(int i=0;i<6;i++){r+=a*n(p,per,s+float(i));t+=a;a*=.5;per*=2.;}return r/t;}
float ridge(vec2 p,float per,float s){float a=.5,r=0.,t=0.;for(int i=0;i<5;i++){float v=1.-abs(n(p,per,s+float(i))*2.-1.);r+=a*v*v;t+=a;a*=.5;per*=2.;}return r/t;}
vec4 vor(vec2 p,vec2 per,float s){p*=per;vec2 i=floor(p),f=fract(p);float a=9.,b=9.;vec2 id=vec2(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,per);vec2 o=vec2(hh(c,512.,s),hh(c,512.,s+5.1));float d=length(g+o*.85+.07-f);if(d<a){b=a;a=d;id=c;}else if(d<b)b=d;}return vec4(a,b-a,id);}
// returns albedo, writes height + roughness
vec3 mat(vec2 p,out float h,out float r){
 float L=uL; vec2 w=vec2(fbm(p,4.,11.),fbm(p,4.,23.))-.5; vec3 c; h=.5; r=.8;
 if(L<.5){ // rock: strata + cracks
  float st=n(vec2(0.,p.y+w.x*.16),14.,2.)*.5+n(vec2(0.,p.y+w.x*.1),38.,4.)*.25; vec4 v=vor(p+w*.1,vec2(5.,7.),3.); float cr=smoothstep(.0,.09,v.y);
  float f=ridge(p+w*.06,6.,7.); h=.22+st*.4+f*.3*cr+cr*.12+(fbm(p,32.,9.)-.5)*.2; float t=fbm(p,3.,31.);
  c=mix(vec3(.21,.195,.185),vec3(.42,.385,.35),clamp(st*1.1+t*.5-.1,0.,1.)); c*=.62+.5*h+.22*fbm(p,40.,5.); c=mix(c,vec3(.30,.31,.20),smoothstep(.6,.75,t)*.35); r=.72+.2*fbm(p,16.,3.);
 }else if(L<1.5){ // grass: layered strokes
  float a=0.,t=0.; for(int i=0;i<4;i++){float s=float(i);float q=n(vec2(p.x*1.+w.x*.02*s,p.y*.25)+vec2(0.),64.,40.+s); vec2 pp=i%2==0?p:p.yx; q=n(vec2(pp.x+w.x*.05,pp.y*.25),72.,40.+s)*n(pp,20.,60.+s); a=max(a,q);t+=q;}
  float cl=fbm(p,6.,8.); h=a*.75+cl*.3; c=mix(vec3(.055,.085,.022),vec3(.23,.27,.075),clamp(a*1.35,0.,1.)); c=mix(c,vec3(.30,.25,.10),smoothstep(.5,.78,cl)*.4); r=.86;
 }else if(L<2.5){ // snow
  float d=fbm(p+w*.1,5.,3.),g=fbm(p,48.,6.); h=d*.75+g*.12; c=mix(vec3(.72,.79,.88),vec3(.93,.95,.98),d*.6+g*.5); r=.52+.3*g;
 }else if(L<3.5){ // sand ripples + pebbles
  float rp=sin((p.y*22.+w.x*7.+w.y*3.)*6.28318)*.5+.5; vec4 v=vor(p,vec2(34.),4.); float pb=smoothstep(.32,.1,v.x)*step(.86,hh(v.zw,512.,2.)); h=rp*.28+pb*.5+fbm(p,64.,2.)*.12;
  c=mix(vec3(.40,.31,.20),vec3(.62,.50,.34),rp*.4+fbm(p,8.,5.)*.6); c=mix(c,vec3(.3,.28,.26)*(.6+hh(v.zw,512.,9.)),pb); r=.9-.25*pb;
 }else if(L<4.5){ // forest floor
  float f=fbm(p,10.,2.); vec4 v=vor(p+w*.05,vec2(26.,18.),8.); float lf=smoothstep(.55,.15,v.x)*hh(v.zw,512.,6.); h=f*.5+lf*.4; c=mix(vec3(.075,.052,.032),vec3(.19,.135,.08),f); c=mix(c,mix(vec3(.26,.13,.045),vec3(.17,.17,.05),hh(v.zw,512.,3.)),lf*.7); r=.88;
 }else if(L<5.5){ // basalt
  vec4 v=vor(p+w*.07,vec2(7.),5.); float cr=smoothstep(0.,.12,v.y); float f=ridge(p,9.,3.); h=cr*.5+f*.3+hh(v.zw,512.,1.)*.15; c=vec3(.045,.042,.046)*(.6+f+.5*fbm(p,30.,2.)); c+=vec3(.05,.022,.012)*fbm(p,5.,7.); r=.6+.3*f;
 }else if(L<6.5){ // ashlar stone blocks (8 rows)
  vec2 q=p*vec2(4.,8.); float row=floor(q.y); q.x+=mod(row,2.)*.5+hh(vec2(row,0.),8.,4.)*.2; vec2 id=vec2(mod(floor(q.x),4.),row),f=fract(q); vec2 e=min(f,1.-f)*vec2(2.,1.); float ed=min(e.x,e.y)+(fbm(p,24.,2.)-.5)*.07; float m=smoothstep(.02,.1,ed);
  float g=fbm(p,20.,5.),s=hh(id,512.,2.); h=m*(.58+s*.14)+g*.26; c=mix(vec3(.30,.275,.24),vec3(.54,.49,.42),s*.6+g*.5); c=mix(vec3(.16,.145,.125),c,m); c*=.78+.4*fbm(p,5.,9.); r=.78+.15*g-.1*s;
 }else if(L<7.5){ // plaster
  float f=fbm(p+w*.1,6.,3.),g=fbm(p,48.,4.); vec4 v=vor(p+w*.08,vec2(4.),2.); float cr=1.-smoothstep(0.,.022,v.y)*1.; cr*=smoothstep(.45,.6,f); h=.5+f*.22+g*.16-cr*.3; c=mix(vec3(.56,.48,.37),vec3(.78,.71,.58),f*.9+g*.2); c*=1.-.45*cr; c=mix(c,vec3(.36,.30,.23),smoothstep(.62,.8,fbm(p,3.,17.))*.5); r=.88;
 }else if(L<8.5){ // roof tiles (12 rows of rounded slates)
  vec2 q=p*vec2(10.,12.); float row=floor(q.y); q.x+=mod(row,2.)*.5; vec2 id=vec2(mod(floor(q.x),10.),row),f=fract(q); float s=hh(id,512.,3.); float x=abs(f.x-.5)*2.; float edge=f.y-.16*x*x-.04*s; float tile=smoothstep(0.,.05,edge); float gap=smoothstep(1.,.93,x);
  h=(1.-f.y)*.62*tile*gap+.12*s+fbm(p,40.,3.)*.12+(1.-tile)*.02; c=mix(vec3(.20,.085,.055),vec3(.42,.19,.115),s); c=mix(c,vec3(.17,.16,.17),step(.8,hh(id,512.,8.))*.7); c*=.55+.5*gap*tile; c*=.75+.5*fbm(p,30.,6.); c=mix(c,vec3(.17,.19,.09),smoothstep(.58,.75,fbm(p,4.,12.))*.45); r=.7+.2*s;
 }else if(L<9.5){ // wood planks
  vec2 q=p*vec2(6.,1.); float id=mod(floor(q.x),6.),f=fract(q.x); float g=n(vec2(p.x+w.x*.015,p.y*.06),96.,3.+id)*.6+n(vec2(p.x+w.y*.02,p.y*.08),48.,9.)*.4; float e=smoothstep(0.,.06,min(f,1.-f)); h=e*.6+g*.3; c=mix(vec3(.095,.055,.03),vec3(.27,.17,.095),g*.8+hh(vec2(id,1.),512.,2.)*.3); c*=.4+.6*e; r=.72+.15*g;
 }else if(L<10.5){ // cobbles
  vec4 v=vor(p+w*.02,vec2(12.),6.); float m=smoothstep(.02,.2,v.y),s=hh(v.zw,512.,2.); h=m*(1.-v.x*.55)*.75+fbm(p,40.,3.)*.12; c=mix(vec3(.17,.16,.155),vec3(.38,.35,.32),s); c=mix(vec3(.07,.062,.05),c,m)*(.75+.4*fbm(p,24.,4.)); r=.55+.2*s;
 }else if(L<11.5){ // dragon scales: overlapping, keeled
  h=0.; float id=0.,sh=0.; vec2 q=p*vec2(12.,14.); for(int k=1;k>=-1;k--){ float row=floor(q.y)+float(k); float ox=mod(row,2.)*.5; vec2 cc=vec2(floor(q.x+ox)+.5-ox,row+.12); vec2 d=(q-cc)*vec2(1.05,.78); float a=length(vec2(d.x*1.,max(d.y,0.)*.86)); float z=1.-a*1.45; if(d.y>-.15&&z>0.){ float keel=exp(-abs(d.x)*9.)*.22; float hh2=.28+sqrt(clamp(z,0.,1.))*.55+keel*z-d.y*.12; if(hh2>h*0.+sh){h=hh2;id=hh(vec2(mod(floor(q.x+ox),12.),mod(row,14.)),512.,3.);sh=hh2*.0+h*.0;} break; } }
  float g=fbm(p,48.,5.); h+=g*.06; c=vec3(.34+.46*h)*(.75+.4*id)*(.85+.3*g); r=.30+.28*g+.15*(1.-h);
 }else if(L<12.5){ // bark
  float a=ridge(vec2(p.x+w.x*.05,p.y*.25+0.),16.,3.); a=n(vec2(p.x+w.x*.06,p.y*.125),24.,3.)*.6+n(vec2(p.x+w.y*.04,p.y*.125),56.,5.)*.4; h=a; c=mix(vec3(.055,.04,.03),vec3(.22,.165,.12),a); r=.92;
 }else{ // worn metal
  float g=fbm(p,24.,3.),s=n(vec2(p.x,p.y*.05),128.,2.); h=.5+g*.2; c=mix(vec3(.55,.37,.14),vec3(.86,.62,.27),g); r=.24+.25*g+.12*s;
 }
 h=clamp(h,0.,1.); return c;
}
void main(){ float h,r; vec3 c=mat(vUv,h,r); if(uMode<.5){o=vec4(sqrt(clamp(c,0.,1.)),h);return;}
 float e=1.5/uSize,a,b,d,f,q; mat(vUv+vec2(e,0),a,q);mat(vUv-vec2(e,0),b,q);mat(vUv+vec2(0,e),d,q);mat(vUv-vec2(0,e),f,q); float e2=7./uSize,s=0.,x; mat(vUv+vec2(e2,e2),x,q);s+=x;mat(vUv+vec2(-e2,e2),x,q);s+=x;mat(vUv+vec2(e2,-e2),x,q);s+=x;mat(vUv-vec2(e2,e2),x,q);s+=x;
 float k=uL>10.5&&uL<11.5?.11:uL>1.5&&uL<2.5?.045:.085; vec3 nn=normalize(vec3((b-a)*k/(2.*e),(f-d)*k/(2.*e),1.)); float ao=clamp(1.-(s*.25-h)*1.8,.25,1.); o=vec4(nn.xy*.5+.5,r,ao); }`;
const N3 = /* glsl */`uniform float uZ;
float h3(vec3 p,float per){p=mod(p,per);p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn3(vec3 p,float per){p*=per;vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i,per),h3(i+vec3(1,0,0),per),f.x),mix(h3(i+vec3(0,1,0),per),h3(i+vec3(1,1,0),per),f.x),f.y),mix(mix(h3(i+vec3(0,0,1),per),h3(i+vec3(1,0,1),per),f.x),mix(h3(i+vec3(0,1,1),per),h3(i+vec3(1,1,1),per),f.x),f.y),f.z);}
float w3(vec3 p,float per){p*=per;vec3 i=floor(p),f=fract(p);float a=9.;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 g=vec3(x,y,z);vec3 q=i+g;vec3 o=vec3(h3(q,per),h3(q+17.,per),h3(q+43.,per));q=g+o-f;a=min(a,dot(q,q));}return 1.-sqrt(min(a,1.));}
void main(){vec3 p=vec3(vUv,uZ); float pf=vn3(p,5.)*.52+vn3(p,10.)*.27+vn3(p,20.)*.14+vn3(p,40.)*.07; float w=w3(p,4.)*.6+w3(p,8.)*.28+w3(p,16.)*.12; float hf=w3(p,8.)*.6+w3(p,16.)*.4; float pw=clamp((pf-(1.-w))/(1.-(1.-w)*.9)+.35,0.,1.); o=vec4(mix(pw,w,.5),hf,pf,vn3(p,24.)); }`;
export function bakeTextures(r, size) {
  const mk = () => { const t = new THREE.WebGLArrayRenderTarget(size, size, LAYERS, { depthBuffer: false }); const x = t.texture; x.wrapS = x.wrapT = THREE.RepeatWrapping; x.minFilter = THREE.LinearMipmapLinearFilter; x.magFilter = THREE.LinearFilter; x.anisotropy = 8; return t; };
  const A = mk(), B = mk(), m = pass(BAKE, { uL: { value: 0 }, uMode: { value: 0 }, uSize: { value: size } }), gl = r.getContext();
  for (const [t, mode] of [[A, 0], [B, 1]]) {
    t.texture.generateMipmaps = false; m.uniforms.uMode.value = mode;
    for (let i = 0; i < LAYERS; i++) { m.uniforms.uL.value = i; draw(r, m, t, i); }
    r.setRenderTarget(null); const id = r.properties.get(t.texture).__webglTexture;
    r.state.bindTexture(gl.TEXTURE_2D_ARRAY, id); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    r.state.unbindTexture();
  }
  U.tA.value = A.texture; U.tB.value = B.texture;
  const V = new THREE.WebGL3DRenderTarget(64, 64, 64, { depthBuffer: false }); const x = V.texture; x.wrapS = x.wrapT = x.wrapR = THREE.RepeatWrapping; x.minFilter = x.magFilter = THREE.LinearFilter; x.generateMipmaps = false;
  const n = pass(N3, { uZ: { value: 0 } }); for (let i = 0; i < 64; i++) { n.uniforms.uZ.value = (i + .5) / 64; draw(r, n, V, i); } U.tN3.value = V.texture; r.setRenderTarget(null);
}
