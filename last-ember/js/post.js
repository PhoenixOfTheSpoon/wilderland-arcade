// The camera pipeline: volumetrics (vapor, clouds, fog), god rays, bloom, anamorphic lens and the final grade.
import * as THREE from 'three';
import { U, pass, draw, GLSL_NOISE, GLSL_SKY, GLSL_WORLD, LAKE, VOLCANO } from './core.js';
const HF = THREE.HalfFloatType, V2 = (x = 1, y = 1) => ({ value: new THREE.Vector2(x, y) }), T = () => ({ value: null }), F = v => ({ value: v });
const RT = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: HF, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, ...o });
const DT = (w, h) => { const d = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); d.minFilter = d.magFilter = THREE.NearestFilter; return d; };

const VOL = /* glsl */`
precision highp sampler3D; uniform highp sampler2D tD; uniform sampler2D tHist,tShadow; uniform mat4 uIVP,uPrevVP,uSM; uniform vec3 uFogCol; uniform float uFrame,uVap,uCld,uFog,uSteps,uHistOn,uNearF,uFar; uniform vec2 uRes;
${GLSL_NOISE}${GLSL_SKY}${GLSL_WORLD.replace('uniform sampler2D uNormT,uLightT', 'uniform sampler2D uLightT')}
const float C0=720.,C1=1180.;
float ph(float m,float g){return (1.-g*g)/(12.566*pow(max(1.+g*g-2.*g*m,.001),1.5));}
float cloudD(vec3 p,bool hi){ float t=(p.y-C0)/(C1-C0); if(t<0.||t>1.)return 0.; float m=cloudMap(p.xz); float cov=smoothstep(.62-uCloudCov*.24,.80-uCloudCov*.14,m); if(cov<.01)return 0.;
 vec3 q=p; q.xz+=uWind*uTime*1.3; float b=texture(tN3,q*vec3(.00062,.00115,.00062)).r; float prof=smoothstep(0.,.13,t)*smoothstep(1.,.25+.5*cov,t); float d=b*prof-(1.-cov*.78); 
 d=clamp(d*2.6,0.,1.); if(hi&&d>0.){ float e=texture(tN3,q*.0062+vec3(0.,-uTime*.004,0.)).g; float e2=texture(tN3,q*.021).g; d=clamp(d-(1.-e)*.46*(1.-d*.55)-(1.-e2)*.2,0.,1.); } return d; }
float shadowAt(vec3 p){ vec4 s=uSM*vec4(p,1.); s.xyz/=s.w; if(any(lessThan(s.xy,vec2(.01)))||any(greaterThan(s.xy,vec2(.99)))||s.z>1.)return 1.; vec4 k=texture(tShadow,s.xy); float d=dot(k,vec4(1./(256.*256.*256.),1./(256.*256.),1./256.,1.)*(255./256.)); return step(s.z-.0015,d); }
void main(){
 float z=texture(tD,vUv).r; vec4 h=uIVP*vec4(vUv*2.-1.,z*2.-1.,1.); vec3 wp=h.xyz/h.w; vec3 rd=wp-uCam; float dist=length(rd); rd/=dist; bool sky=z>=.99999; if(sky)dist=20000.;
 float jit=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uFrame*.61803); float mu=dot(rd,uSunDir); vec3 L=vec3(0); float Tr=1.; float repD=min(dist,1500.);
 vec3 amb=mix(uHor,uZen,.45)*uSkyMul;
 // ---- volumetric fog and lake mist, lit through the shadow map so beams appear
 if(uFog+uVap>0.){ float far=min(dist,1500.); float n=uSteps; float pp=ph(mu,.56)*.85+.04; 
  for(float i=0.;i<n;i++){ float a=(i+jit)/n; float t=far*a*a; float dt=far*(2.*a)/n; vec3 p=uCam+rd*t; if(p.y>620.)continue; 
   float nz=texture(tN3,(p+vec3(uTime*3.,0.,uTime*1.4))*vec3(.0021,.0052,.0021)).b; float nz2=texture(tN3,(p-vec3(uTime*2.,uTime*.6,0.))*.011).b; float dn=uFog*.00040*exp(-max(p.y-40.,0.)*.0095)*smoothstep(.30,.72,nz)*2.4;
   vec2 lq=(p.xz-vec2(${LAKE.x}.,${LAKE.z}.))/vec2(${LAKE.rx}.,${LAKE.rz}.); float lm=smoothstep(1.5,.8,length(lq))*exp(-max(p.y-${LAKE.y}.,0.)*.12)*step(${LAKE.y}.-1.,p.y); dn+=uVap*lm*.012*smoothstep(.42,.70,nz2*.6+nz*.4);
   if(dn<1e-6)continue; float sh=shadowAt(p)*sunVis(p,uSunDir); vec3 s=uSunCol*pp*sh*1.25+amb*.30; float e=exp(-dn*dt); L+=Tr*(1.-e)*s; Tr*=e; if(Tr<.02)break; } }
 // ---- ray-marched vapor: the volcano's plume, lit from below by lava
 if(uVap>0.){ vec3 o0=uCam-vec3(${VOLCANO.x}.,390.,${VOLCANO.z}.); float R=430.,H=900.; vec2 dr=rd.xz; float a=dot(dr,dr),b=dot(o0.xz,dr),c=dot(o0.xz,o0.xz)-R*R,ds=b*b-a*c; if(ds>0.&&a>1e-6){ float q=sqrt(ds); float t0=max((-b-q)/a,0.),t1=min((-b+q)/a,dist); 
   if(t1>t0){ float n=uSteps*1.3,dt=(t1-t0)/n; for(float i=0.;i<n;i++){ vec3 p=o0+rd*(t0+(i+jit)*dt); if(p.y<0.||p.y>H)continue; float y=p.y/H; vec2 ctr=vec2(y*y*230.,y*y*110.); float rr=80.+y*260.; float d=length(p.xz-ctr)/rr; if(d>1.3)continue; vec3 q2=p*vec3(1.,.8,1.)-vec3(0.,uTime*22.,0.); float w=texture(tN3,q2*.0034).r*.75+texture(tN3,q2*.0125).g*.33; float dn=smoothstep(.16,.8,w*(1.25-d*d*.95)-.18)*smoothstep(1.,.45,y)*smoothstep(0.,.05,y)*.05; if(dn<1e-4)continue; 
     float oc=texture(tN3,(q2+uSunDir*70.)*.0034).r; vec3 s=uSunCol*(ph(mu,.45)*1.5+.05)*exp(-oc*2.2)*.9+amb*.32+vec3(1.,.2,.035)*2.6*exp(-p.y*.013); s*=vec3(.62,.58,.58); float e=exp(-dn*dt); L+=Tr*(1.-e)*s; Tr*=e; if(Tr<.02)break; } } } }
 // ---- volumetric clouds
 if(uCld>0.&&Tr>.02&&uCloudOn>.5){ float t0,t1; if(uCam.y<C0){t0=(C0-uCam.y)/rd.y;t1=(C1-uCam.y)/rd.y;if(rd.y<=.004)t0=t1=-1.;}else if(uCam.y>C1){t0=(C1-uCam.y)/rd.y;t1=(C0-uCam.y)/rd.y;if(rd.y>=-.004)t0=t1=-1.;}else{t0=0.;t1=rd.y>0.?(C1-uCam.y)/rd.y:(C0-uCam.y)/rd.y;}
  t1=min(t1,min(dist,t0+5200.)); if(t1>max(t0,0.)&&t0<15000.){ float n=uSteps*2.6,dt=(t1-t0)/n,cT=1.,wd=0.,ws=0.; vec3 cL=vec3(0); float pp=mix(ph(mu,.8),ph(mu,-.15),.35)*1.0+ph(mu,.35)*.5; 
   for(float i=0.;i<n;i++){ float t=t0+(i+jit)*dt; vec3 p=uCam+rd*t; float d=cloudD(p,true); if(d<.004)continue; float od=0.,st=26.; vec3 q=p; for(int k=0;k<5;k++){ q+=uSunDir*st; od+=cloudD(q,k<2)*st; st*=1.7; } float hf=(p.y-C0)/(C1-C0);
     float be=exp(-od*.014)+.42*exp(-od*.003)+.45*exp(-od*.0005); float pw=1.-.75*exp(-d*7.); vec3 s=uSunCol*be*pw*pp*2.5+mix(uHor*.72,uZen*1.3+uHor*.75,hf)*(.62+.55*hf)*uSkyMul; float e=exp(-d*.022*dt); cL+=cT*(1.-e)*s; wd+=cT*(1.-e)*t; ws+=cT*(1.-e); cT*=e; if(cT<.02)break; }
   if(ws>0.){ wd/=ws; float fade=exp(-wd*.00016); vec3 sc=skyColor(normalize(vec3(rd.x,max(rd.y,.01),rd.z))); cL=mix(sc*(1.-cT),cL,fade); L+=Tr*cL; Tr*=cT; if(sky)repD=wd; } } }
 vec4 c=vec4(L,Tr);
 if(uHistOn>.5){ vec4 q=uPrevVP*vec4(uCam+rd*repD,1.); vec2 uv=q.xy/q.w*.5+.5; if(q.w>0.&&all(greaterThan(uv,vec2(0)))&&all(lessThan(uv,vec2(1)))){ vec4 pv=texture(tHist,uv); float df=abs(pv.a-c.a); c=mix(c,pv,.88*smoothstep(.75,.25,df)); } }
 if(any(isnan(c))||any(isinf(c)))c=vec4(0,0,0,1); o=c; }`;

const COMP = /* glsl */`
uniform sampler2D tC,tV; uniform highp sampler2D tD; uniform mat4 uIVP; uniform vec2 uVR; uniform float uHaze,uSea; uniform vec3 uCam;
${GLSL_SKY}
void main(){ vec4 c=texture(tC,vUv); float z=texture(tD,vUv).r; vec4 h=uIVP*vec4(vUv*2.-1.,z*2.-1.,1.); vec3 wp=h.xyz/h.w; vec3 rd=wp-uCam; float d=length(rd); rd/=d;
 if(z<.99999&&uSea<.5){ // aerial perspective: distance fades toward the sky's own colour
  float hd=mix(wp.y,uCam.y,.5); float od=d*uHaze*exp(-max(hd,0.)*.0011); vec3 ext=exp(-od*vec3(.75,1.,1.32)); vec3 sc=skyColor(normalize(vec3(rd.x,max(rd.y,.0)+.045,rd.z))); c.rgb=c.rgb*ext+sc*(1.-ext)*.92; }
 // depth-aware upsample of the half-res volumetrics
 vec2 px=1./uVR; vec4 v=vec4(0); float ws=0.; for(int j=0;j<2;j++)for(int i=0;i<2;i++){ vec2 b=(floor(vUv*uVR-.5)+vec2(i,j)+.5)*px; vec2 f=1.-abs(vUv-b)*uVR; float zz=texture(tD,b).r; float w=max(f.x,0.)*max(f.y,0.)*(1./(.00002+abs(zz-z)*8.))+1e-6; v+=texture(tV,b)*w; ws+=w; } v/=ws;
 o=vec4(c.rgb*v.a+v.rgb,1.); }`;
const RAYS = /* glsl */`uniform sampler2D tC; uniform highp sampler2D tD; uniform sampler2D tV; uniform vec2 uSun; uniform float uMode,uAsp,uAmt;
void main(){ if(uMode<.5){ float z=texture(tD,vUv).r; float k=texture(tV,vUv).a; vec3 c=texture(tC,vUv).rgb; vec2 q=(vUv-uSun)*vec2(uAsp,1.); float f=exp(-dot(q,q)*7.); o=vec4(min(c,vec3(6.))*step(.99999,z)*k*f,1.); return; }
 vec2 d=(uSun-vUv)*.92/40.; vec2 p=vUv+d*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))); vec3 s=vec3(0); float w=1.; for(int i=0;i<40;i++){ s+=texture(tC,p).rgb*w; w*=.962; p+=d; } o=vec4(s/40.*uAmt,1.); }`;
const DOWN = /* glsl */`uniform sampler2D tC; uniform vec2 uPx; uniform float uFirst; vec3 s(vec2 q){vec3 c=texture(tC,vUv+q*uPx).rgb; if(uFirst>.5){c=min(c,vec3(60.)); float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.9,2.6,l)*1./(1.+l*.03);} return c;}
void main(){ vec3 a=s(vec2(0))*.125; a+=(s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.125; a+=(s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,2))+s(vec2(0,-2)))*.0625; a+=(s(vec2(-2,-2))+s(vec2(2,-2))+s(vec2(-2,2))+s(vec2(2,2)))*.03125; o=vec4(a,1.); }`;
const UP = /* glsl */`uniform sampler2D tC,tB2; uniform vec2 uPx; uniform float uW; vec3 s(vec2 q){return texture(tC,vUv+q*uPx).rgb;}
void main(){ vec3 a=s(vec2(0))*4.+(s(vec2(1,0))+s(vec2(-1,0))+s(vec2(0,1))+s(vec2(0,-1)))*2.+s(vec2(1,1))+s(vec2(-1,1))+s(vec2(1,-1))+s(vec2(-1,-1)); o=vec4(a/16.*uW+texture(tB2,vUv).rgb,1.); }`;
const STREAK = /* glsl */`uniform sampler2D tC; uniform float uStep,uCut; uniform vec2 uPx; void main(){ vec3 c=vec3(0); float w=0.; for(int i=-4;i<=4;i++){ float k=exp(-abs(float(i))*.34); vec3 t=texture(tC,vUv+vec2(float(i)*uStep*uPx.x,0.)).rgb; if(uCut>0.){t=max(t-uCut,0.); float l=dot(t,vec3(.33)); t=mix(t,vec3(l),.35);} c+=t*k; w+=k; } o=vec4(c/w,1.); }`;
const FINAL = /* glsl */`uniform sampler2D tC,tBl,tSt,tRy,tG; uniform float uDash,uBloom,uAna,uRays,uExp,uTime,uAsp,uHurt,uNight; uniform vec2 uRes,uSun;
vec3 aces(vec3 v){ v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v; v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081); return mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v; }
void main(){ vec2 q=vUv-.5; float r2=dot(q*vec2(uAsp*.7,1.),q*vec2(uAsp*.7,1.)); float rm=.25*(uAsp*uAsp*.49+1.); vec2 uv=vUv+q*(r2-rm)*.035*uAna; uv=clamp(uv,.5/uRes,1.-.5/uRes); vec2 ca=q*vec2(1.,.25)*r2*.0055*uAna;
 vec3 c=vec3(texture(tC,uv+ca).r,texture(tC,uv).g,texture(tC,uv-ca).b); 
 if(uDash>.01){ vec3 b=vec3(0); float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))); for(int i=0;i<20;i++){ float k=(float(i)+j)/20.; b+=min(texture(tC,mix(uv,vec2(.5,.47),k*.14*uDash*smoothstep(.02,.3,r2))).rgb,vec3(2.5)); } c=mix(c,b/20.,min(1.,uDash*1.5)); }
 // light sharpen
 vec2 px=1./uRes; vec3 bl=(texture(tC,uv+vec2(px.x,0)).rgb+texture(tC,uv-vec2(px.x,0)).rgb+texture(tC,uv+vec2(0,px.y)).rgb+texture(tC,uv-vec2(0,px.y)).rgb)*.25; bl=min(bl,c*1.6+.02); c=max(c+(c-bl)*.38*(1.-smoothstep(1.,4.,max(c.r,c.g))),0.);
 c+=texture(tBl,uv).rgb*uBloom; c+=texture(tRy,uv).rgb*uRays;
 if(uAna>0.){ vec3 s=vec3(0); float sw=0.; for(int i=-4;i<=4;i++){ float k=exp(-float(i*i)*.16); s+=texture(tSt,uv+vec2(0.,float(i)*.011)).rgb*k; sw+=k; } s*=.62/sw; c+=s*mix(vec3(.55,.75,1.25),vec3(.35,.6,1.6),uNight)*.55*uAna; // horizontal blue streaks
  vec3 g=vec3(0); for(int i=0;i<4;i++){ float k=i==0?-.55:i==1?-1.25:i==2?.42:-.28; vec2 p=(vUv-.5)*k+.5; vec2 e=smoothstep(vec2(.5),vec2(.2),abs(p-.5)); g+=texture(tG,p).rgb*e.x*e.y*(i==0?vec3(.2,.5,1.):i==1?vec3(1.,.45,.2):i==2?vec3(.3,1.,.6):vec3(.8,.4,1.))*.022; } c+=g*uAna; }
 c*=uExp*(1.-r2*.55); c=aces(c*1.05); c=clamp(c,0.,1.); c=pow(c,vec3(1./2.2)); 
 float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.10); c=mix(c,c*c*(3.-2.*c),.36); c+=mix(vec3(-.006,.0,.014),vec3(.012,.004,-.012),l); 
 c=mix(c,vec3(.55,.03,.01),uHurt*smoothstep(.12,.6,r2)); float g=fract(sin(dot(gl_FragCoord.xy+fract(uTime)*61.,vec2(12.9898,78.233)))*43758.5453)-.5; c+=g*.006; o=vec4(c,1.); }`;

// Temporal upscaling: every frame is drawn with a tiny sub-pixel shift and merged into a full-resolution history,
// so edges, leaves and light shafts come out smooth and sharp even when the 3D view is drawn smaller than the screen.
const TAA = /* glsl */`uniform sampler2D tC,tH; uniform highp sampler2D tD; uniform vec2 uIn,uOut,uJit; uniform mat4 uIVP,uPrev; uniform float uValid; uniform vec3 uHero,uHeroD;
vec3 tm(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));} vec3 itm(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),.004);}
vec3 hist(vec2 uv){ vec2 p=uv*uOut,c=floor(p-.5)+.5,f=p-c; vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2; vec2 a=(c-1.)/uOut,b=(c+w2/w)/uOut,d=(c+2.)/uOut; vec4 r=vec4(0);
 r+=vec4(texture(tH,vec2(b.x,a.y)).rgb,1.)*w.x*w0.y; r+=vec4(texture(tH,vec2(a.x,b.y)).rgb,1.)*w0.x*w.y; r+=vec4(texture(tH,b).rgb,1.)*w.x*w.y; r+=vec4(texture(tH,vec2(d.x,b.y)).rgb,1.)*w3.x*w.y; r+=vec4(texture(tH,vec2(b.x,d.y)).rgb,1.)*w.x*w3.y; return max(r.rgb/r.a,0.); }
void main(){ vec2 q=(vUv+uJit)*uIn; ivec2 b=ivec2(floor(q)),mx=ivec2(uIn)-1; vec3 s=vec3(0),m=vec3(0),m2=vec3(0),lo=vec3(9),hi=vec3(0); float ws=0.,wm=0.,zc=1.; 
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ ivec2 t=clamp(b+ivec2(x,y),ivec2(0),mx); vec3 c=tm(texelFetch(tC,t,0).rgb); vec2 d=vec2(b+ivec2(x,y))+.5-q; float w=exp(-dot(d,d)*2.6); s+=c*w; ws+=w; wm=max(wm,w); m+=c; m2+=c*c; lo=min(lo,c); hi=max(hi,c); zc=min(zc,texelFetch(tD,t,0).r); }
 vec3 cur=s/ws; m/=9.; vec3 sg=sqrt(max(m2/9.-m*m,0.)); vec4 h=uIVP*vec4((vUv+uJit)*2.-1.,zc*2.-1.,1.); vec3 wp=h.xyz/h.w; if(distance(wp,uHero)<13.)wp-=uHeroD; vec4 p=uPrev*vec4(wp,1.); vec2 uv=p.xy/p.w*.5+.5;
 if(uValid<.5||p.w<=0.||any(lessThan(uv,vec2(0)))||any(greaterThan(uv,vec2(1)))){ o=vec4(cur,1.); return; }
 vec3 H=hist(uv); H=clamp(H,max(lo,m-sg*1.35),min(hi,m+sg*1.35)); float mv=length((uv-vUv)*uOut); float a=mix(.045,.13,wm)+min(mv*.0025,.05); vec3 r=mix(H,cur,a); if(any(isnan(r)))r=cur; o=vec4(r,1.); }`;
const UNTM = 'uniform sampler2D tC; void main(){ vec3 c=texture(tC,vUv).rgb; o=vec4(c/max(1.-max(c.r,max(c.g,c.b)),.004),1.); }';
export class Post {
  constructor(r) {
    this.r = r; this.on = { vapor: 1, clouds: 1, rays: 1, ana: 1, bloom: 1, fog: 1 }; this.frame = 0; this.pvp = new THREE.Matrix4(); this.sunUV = new THREE.Vector2();
    this.mCopy = pass('uniform sampler2D tC; uniform highp sampler2D tD; void main(){o=texture(tC,vUv); gl_FragDepth=texture(tD,vUv).r;}', { tC: T(), tD: T() }, { depthTest: true, depthWrite: true, depthFunc: THREE.AlwaysDepth });
    this.mVol = pass(VOL, { ...U, tD: T(), tHist: T(), tShadow: T(), uIVP: F(new THREE.Matrix4()), uPrevVP: F(this.pvp), uSM: F(new THREE.Matrix4()), uFrame: F(0), uVap: F(1), uCld: F(1), uFog: F(1), uSteps: F(20), uHistOn: F(0), uRes: V2(), uFar: F(1), uNearF: F(1), uFogCol: F(new THREE.Vector3()) });
    this.mComp = pass(COMP, { ...U, tC: T(), tV: T(), tD: T(), uIVP: this.mVol.uniforms.uIVP, uVR: V2(), uHaze: F(.000105) });
    this.mTaa = pass(TAA, { tC: T(), tH: T(), tD: T(), uIn: V2(), uOut: V2(), uJit: V2(0, 0), uIVP: this.mVol.uniforms.uIVP, uPrev: F(new THREE.Matrix4()), uValid: F(0), uHero: F(new THREE.Vector3()), uHeroD: F(new THREE.Vector3()) }); this.jit = new THREE.Vector2(); this.jn = 0; this.vpClean = new THREE.Matrix4();
    this.mUn = pass(UNTM, { tC: T() });
    this.mRays = pass(RAYS, { tC: T(), tD: T(), tV: T(), uSun: F(this.sunUV), uMode: F(0), uAsp: F(1), uAmt: F(1) });
    this.mDown = pass(DOWN, { tC: T(), uPx: V2(), uFirst: F(0) }); this.mUp = pass(UP, { tC: T(), tB2: T(), uPx: V2(), uW: F(.85) }); this.mStreak = pass(STREAK, { tC: T(), uStep: F(1), uCut: F(0), uPx: V2() });
    this.mFinal = pass(FINAL, { tC: T(), tBl: T(), tSt: T(), tRy: T(), tG: T(), uBloom: F(.1), uAna: F(1), uRays: F(1), uExp: F(1), uTime: U.uTime, uAsp: F(1), uRes: V2(), uSun: F(this.sunUV), uHurt: F(0), uDash: F(0), uNight: U.uNight });
  }
  jitter(cam) { // Halton sequence, 16 positions inside one pixel
    this.vpClean.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); const H = (i, b) => { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = i / b | 0; } return r; }; const i = (this.jn++ % 16) + 1; this.jit.set((H(i, 2) - .5) / this.w, (H(i, 3) - .5) / this.h); cam.projectionMatrix.elements[8] -= this.jit.x * 2; cam.projectionMatrix.elements[9] -= this.jit.y * 2; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); }
  resize(w, h, q, ow = w, oh = h) { this.ow = ow; this.oh = oh; for (const k of ['tA', 'tB', 'out']) this[k]?.dispose(); this.tA = RT(ow, oh); this.tB = RT(ow, oh); this.out = RT(ow, oh);
    this.w = w = Math.max(2, w | 0); this.h = h = Math.max(2, h | 0); for (const k of ['scene', 'main', 'comp', 'volA', 'volB', 'rA', 'rB', 's1', 's2']) if (this[k]) { this[k].depthTexture?.dispose(); this[k].dispose(); } this.mips?.forEach(m => m.forEach(x => x.dispose()));
    this.scene = RT(w, h, { depthBuffer: true, samples: q.msaa, depthTexture: DT(w, h) }); this.main = RT(w, h, { depthBuffer: true, depthTexture: DT(w, h) }); this.comp = RT(w, h);
    const v = q.vol; this.volA = RT(w * v, h * v); this.volB = RT(w * v, h * v); this.rA = RT(w / 4, h / 4); this.rB = RT(w / 4, h / 4); this.s1 = RT(w / 8, h / 4); this.s2 = RT(w / 8, h / 4);
    this.mips = []; let a = w, b = h; for (let i = 0; i < 6; i++) { a /= 2; b /= 2; this.mips.push([RT(a, b), RT(a, b)]); } this.frame = 0; this.mVol.uniforms.uSteps.value = q.steps; this.q = q;
  }
  run(cam, sky, expo) {
    const r = this.r, on = this.on, v = this.mVol.uniforms; this.frame++;
    const vp = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); v.uIVP.value.copy(vp).invert(); v.tD.value = this.main.depthTexture; v.tHist.value = this.volB.texture; v.uFrame.value = this.frame % 64; v.uHistOn.value = this.frame > 2 ? 1 : 0;
    v.uVap.value = on.vapor; v.uCld.value = on.clouds; v.uFog.value = on.fog; const s = sky.sun.shadow; v.tShadow.value = s.map ? s.map.texture : null; v.uSM.value.copy(s.matrix);
    draw(r, this.mVol, this.volA); this.pvp.copy(vp);
    const c = this.mComp.uniforms; c.tC.value = this.main.texture; c.tV.value = this.volA.texture; c.tD.value = this.main.depthTexture; c.uVR.value.set(this.volA.width, this.volA.height); draw(r, this.mComp, this.comp);
    // temporal upscale to the full screen resolution
    const ta = this.mTaa.uniforms; ta.tC.value = this.comp.texture; ta.tH.value = this.tB.texture; ta.tD.value = this.main.depthTexture; ta.uIn.value.set(this.w, this.h); ta.uOut.value.set(this.ow, this.oh); ta.uJit.value.copy(this.jit); ta.uValid.value = this.frame > 1 ? 1 : 0; draw(r, this.mTaa, this.tA); ta.uPrev.value.copy(this.vpClean); this.mUn.uniforms.tC.value = this.tA.texture; draw(r, this.mUn, this.out);[this.tA, this.tB] = [this.tB, this.tA];
    // god rays
    const sp = U.uSunDir.value.clone().multiplyScalar(1e4).add(cam.position).project(cam); const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd); const facing = fwd.dot(U.uSunDir.value); this.sunUV.set(sp.x * .5 + .5, sp.y * .5 + .5);
    const ra = on.rays && facing > .15, ry = this.mRays.uniforms; if (ra) { ry.uAsp.value = this.w / this.h; ry.uMode.value = 0; ry.tC.value = this.comp.texture; ry.tD.value = this.main.depthTexture; ry.tV.value = this.volA.texture; draw(r, this.mRays, this.rA); ry.uMode.value = 1; ry.tC.value = this.rA.texture; ry.uAmt.value = Math.min(1, (facing - .15) * 2.2); draw(r, this.mRays, this.rB); }
    // bloom pyramid
    const f = this.mFinal.uniforms, d = this.mDown.uniforms, u = this.mUp.uniforms, M = this.mips; let src = this.out; if (on.bloom || on.ana) for (let i = 0; i < 6; i++) { d.tC.value = src.texture; d.uPx.value.set(1 / src.width, 1 / src.height); d.uFirst.value = i ? 0 : 1; draw(r, this.mDown, M[i][0]); src = M[i][0]; }
    if (on.bloom) for (let i = 4; i >= 0; i--) { const s0 = i == 4 ? M[5][0] : M[i + 1][1]; u.tC.value = s0.texture; u.tB2.value = M[i][0].texture; u.uPx.value.set(1 / s0.width, 1 / s0.height); draw(r, this.mUp, M[i][1]); }
    if (on.ana) { const s = this.mStreak.uniforms; s.uPx.value.set(1 / this.s1.width, 1); let a = M[1][0], b = this.s1, step = 1; for (let i = 0; i < 4; i++) { s.tC.value = a.texture; s.uStep.value = step; s.uCut.value = i ? 0 : 1.7; draw(r, this.mStreak, b); a = b; b = b === this.s1 ? this.s2 : this.s1; step *= 3.1; } f.tSt.value = a.texture; }
    f.tC.value = this.out.texture; f.tBl.value = M[0][1].texture; f.tG.value = M[3][0].texture; f.tRy.value = this.rB.texture; f.uBloom.value = on.bloom ? .16 : 0; f.uAna.value = on.ana ? 1 : 0; f.uRays.value = ra ? .24 : 0; f.uExp.value = expo; f.uAsp.value = this.w / this.h; f.uRes.value.set(this.ow, this.oh);
    draw(r, this.mFinal, null);[this.volA, this.volB] = [this.volB, this.volA];
  }
}
