// Shared constants, uniforms, noise and the PBR material factory used by every other module.
import * as THREE from 'three';
export const WORLD = 6000, N = 1024, CELL = WORLD / N;
// The known land is one page of 6000 m. Every island far out at sea has a page of its own (3000 m), so the world can be huge and stay fast.
export const PN = 512, PAGE = PN * CELL, EDGE = 11200, AW = 1026, AH = 1025 + 3 * 513;
const at = v => Math.round(v / CELL) * CELL;
export const ISLES = [
  { k: 'jungle', n: 'Mossfang Island', d: 'A hot, green jungle around an old temple', x: at(6600), z: at(3300), c: '#7fd66b' },
  { k: 'ice', n: 'Frosthorn', d: 'Glaciers, yetis and lights in the sky', x: at(-1700), z: at(-7400), c: '#a8e4ff' },
  { k: 'pirate', n: 'Crookhook Cove', d: 'Pirates, cannons and buried treasure', x: at(-6700), z: at(2300), c: '#ffb257' },
  { k: 'sky', n: 'The Cloudsteps', d: 'Islands that float in the clouds', x: at(5600), z: at(-5200), c: '#ffd9f2' },
  { k: 'tekox', n: 'Tekox Island', d: 'That one guy lives here', x: at(500), z: at(7600), c: '#d08bff' },
  { k: 'deep', n: 'The Sunken City', d: 'Far below the waves, somebody left the lights on', x: at(-6100), z: at(-3300), c: '#5fe0d8' }];
ISLES.forEach((o, i) => { o.i = i; o.x0 = o.x - PAGE / 2; o.z0 = o.z - PAGE / 2; o.ax = (i % 2) * 513; o.ay = 1025 + (i >> 1) * 513; });
export const isleAt = (x, z) => { if (x > -3000 && x < 3000 && z > -3000 && z < 3000) return null; for (const o of ISLES) if (Math.abs(x - o.x) <= PAGE / 2 && Math.abs(z - o.z) <= PAGE / 2) return o; return null; };
export const isle = k => ISLES.find(o => o.k == k);
export const CITY = { x: 0, z: 0, y: 74, r: 235 };
export const LAKE = { x: 30, z: 500, rx: 330, rz: 235, y: 62 };
export const FORT = { x: 330, z: -1010, y: 68, r: 150 };
// when the player is inside a dungeon, Z.on replaces the ground, walls and water
// Z.low: you are flying below the floating islands, so they are a roof and not the ground
// Z.sea: you are under water, in the Sunken City
export const Z = { on: null, low: 0, sea: 0 };
export const VOLCANO = { x: 1080, z: 480, r: 620, h: 560 };

const u = v => ({ value: v });
export const U = {
  uTime: u(0), uSunDir: u(new THREE.Vector3(0.36, 0.25, -0.9).normalize()), uSunCol: u(new THREE.Color()),
  uZen: u(new THREE.Color()), uHor: u(new THREE.Color()), uGlow: u(new THREE.Color()), uStars: u(0), uSkyMul: u(1),
  uCam: u(new THREE.Vector3()), uFocus: u(new THREE.Vector3()), uHeight: u(null), uNormT: u(null), uLightT: u(null), tA: u(null), tB: u(null), tN3: u(null),
  uPBR: u(1), uCloudOn: u(1), uWind: u(new THREE.Vector2(9, 4)), uCloudCov: u(0.5), uNight: u(0), uCave: u(0), uIsle: u(-1), uSea: u(0), uVil: u(new THREE.Vector3(9e5, 9e5, 0)),
};

export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));

// 2D gradient noise (CPU)
const P = new Uint8Array(512), GX = new Float32Array(256), GY = new Float32Array(256);
{ const r = rng(90217), p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0;[p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) P[i] = p[i & 255]; for (let i = 0; i < 256; i++) { const a = r() * 6.2832; GX[i] = Math.cos(a) * 1.5; GY[i] = Math.sin(a) * 1.5; } }
export function noise2(x, y) {
  const xf = Math.floor(x), yf = Math.floor(y), X = xf & 255, Y = yf & 255; x -= xf; y -= yf;
  const a = P[P[X] + Y], b = P[P[X + 1] + Y], c = P[P[X] + Y + 1], d = P[P[X + 1] + Y + 1];
  const s = x * x * x * (x * (x * 6 - 15) + 10), t = y * y * y * (y * (y * 6 - 15) + 10);
  const n0 = GX[a] * x + GY[a] * y, n1 = GX[b] * (x - 1) + GY[b] * y, n2 = GX[c] * x + GY[c] * (y - 1), n3 = GX[d] * (x - 1) + GY[d] * (y - 1);
  const u0 = n0 + s * (n1 - n0), u1 = n2 + s * (n3 - n2); return u0 + t * (u1 - u0);
}
export function fbm2(x, y, o) { let a = .5, s = 0; for (let i = 0; i < o; i++) { s += a * noise2(x, y); x = x * 2.03 + 17.1; y = y * 2.03 - 9.3; a *= .5; } return s; }

export const GLSL_NOISE = /* glsl */`
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float vfbm(vec2 p){return vn(p)*.5+vn(p*2.03+7.1)*.25+vn(p*4.1+3.7)*.125+vn(p*8.2+1.3)*.0625;}
`;
export const GLSL_SKY = /* glsl */`
uniform vec3 uSunDir,uSunCol,uZen,uHor,uGlow; uniform float uTime,uStars,uNight,uSkyMul;
vec3 skyColor(vec3 d){
  float h=max(d.y,0.), mu=max(dot(d,uSunDir),0.);
  vec3 c=mix(uHor,uZen,1.-exp(-h*4.2));
  float side=pow(mu,2.5)*exp(-h*3.2);
  c=mix(c,uGlow,side*.6);
  c+=uSunCol*(.018*pow(mu,10.)+.07*pow(mu,120.));
  c=mix(c,uHor*.55,smoothstep(0.,-.25,d.y));
  return c*uSkyMul;
}`;
export const GLSL_WORLD = /* glsl */`
uniform highp sampler2D uHeight; uniform sampler2D uNormT,uLightT; uniform highp sampler3D tN3; uniform vec2 uWind; uniform float uCloudOn,uCloudCov; uniform vec3 uCam;
const float WORLD=${WORLD}.; const float CELL=${CELL.toFixed(6)}; uniform int uIsle;
const vec4 PG[${ISLES.length}]=vec4[${ISLES.length}](${ISLES.map(o => `vec4(${o.x0.toFixed(4)},${o.z0.toFixed(4)},${o.ax}.,${o.ay}.)`).join()});
// which page a place is on: -1 the known land, -2 open sea, 0.. an island
int pageOf(vec2 p){ if(abs(p.x)<3000.01&&abs(p.y)<3000.01)return -1; for(int i=0;i<${ISLES.length};i++){ vec2 q=p-PG[i].xy; if(q.x>-.01&&q.y>-.01&&q.x<${PAGE}.01&&q.y<${PAGE}.01)return i; } return -2; }
vec2 gcell(vec2 p){ int i=pageOf(p); if(i==-1)return clamp(p/CELL+${N / 2}.,vec2(0.),vec2(${N}.)-.001); if(i<0)return vec2(0.); return clamp((p-PG[i].xy)/CELL,vec2(0.),vec2(${PN}.)-.001)+PG[i].zw; }
vec2 wuv(vec2 p){ return (gcell(p)+.5)/vec2(${AW}.,${AH}.); }
// the scorch map holds the known land and the island you are on
vec2 buv(vec2 p){ int i=pageOf(p); if(i==-1)return (p/WORLD+.5)*vec2(1.,.6666667); if(i<0||i!=uIsle)return vec2(.8,.95); return (p-PG[i].xy)/${PAGE}.*vec2(.5,.3333333)*.998+vec2(0.,.6675); }
float terrainH(vec2 p){ vec2 g=gcell(p); ivec2 i=ivec2(g); vec2 f=g-vec2(i);
 float a=texelFetch(uHeight,i,0).r,b=texelFetch(uHeight,i+ivec2(1,0),0).r,c=texelFetch(uHeight,i+ivec2(0,1),0).r,d=texelFetch(uHeight,i+ivec2(1,1),0).r;
 return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float cloudMap(vec2 p){ vec2 q=(p+uWind*uTime)*.000165; float n=texture(tN3,vec3(q,.37)).b*.62+texture(tN3,vec3(q*2.7+.3,.71)).b*.38; return n; }
float cloudShadow(vec3 p,vec3 s){ vec2 q=p.xz+s.xz/max(s.y,.2)*max(800.-p.y,0.); return 1.-.6*uCloudOn*smoothstep(.56-uCloudCov*.16,.72-uCloudCov*.12,cloudMap(q)); }
// height a point needs to be above to see the sun over the mountains (baked per time of day)
float sunVis(vec3 p,vec3 s){ int pi=pageOf(p.xz); float k=1.; vec2 uv=wuv(p.xz); if(pi>-2&&(pi!=3||p.y>380.)) k=smoothstep(-2.,16.,p.y-texture(uLightT,uv).r); return k*cloudShadow(p,s); }
float terrAO(vec2 p){ return texture(uLightT,wuv(p)).g; }
`;

// MeshStandardMaterial with our own surface code: `surf` fills alb, rgh, met, N (world), emi, ao.
export function pbr({ surf, vert = '', decl = '', vdecl = '', uniforms = {}, key, transl = '', ...params }) {
  const m = new THREE.MeshStandardMaterial(params);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, uniforms);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vW,vWN; varying vec2 vMUv;\n#ifdef HAS_MUV\nattribute vec2 uv0;\n#endif\n${GLSL_NOISE}\n${GLSL_WORLD.replace('uniform vec2 uWind', 'uniform float uTime; uniform vec2 uWind')}\n${vdecl}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n#ifdef HAS_MUV\nvMUv=uv0;\n#endif\n${vert}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 w4=vec4(transformed,1.);
        #ifdef USE_INSTANCING
        w4=instanceMatrix*w4;
        #endif
        vW=(modelMatrix*w4).xyz; vWN=inverseTransformDirection(transformedNormal,viewMatrix); }`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vW,vWN; varying vec2 vMUv; uniform highp sampler2DArray tA,tB; uniform float uPBR,uCave; uniform vec3 uFocus; uniform float uSea;
        ${GLSL_NOISE}${GLSL_SKY}${GLSL_WORLD}
        vec4 texA(vec2 uv,float l){vec4 a=texture(tA,vec3(uv,l),-.6); a.rgb*=a.rgb; if(uPBR<.5)a=vec4(textureLod(tA,vec3(.5,.5,l),12.).rgb,.5),a.rgb*=a.rgb; return a;}
        vec4 texB(vec2 uv,float l){vec4 b=texture(tB,vec3(uv,l),-.5); b.xy=b.xy*2.-1.; if(uPBR<.5)b=vec4(0,0,.85,1); return b;}
        vec3 bump(vec3 N,vec2 uv,vec2 nxy){ vec3 dx=dFdx(vW),dy=dFdy(vW); vec2 a=dFdx(uv),b=dFdy(uv); vec3 p=cross(dy,N),q=cross(N,dx); vec3 T=p*a.x+q*b.x,B=p*a.y+q*b.y; float k=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20)); return normalize(T*k*nxy.x+B*k*nxy.y+N*sqrt(max(1.-dot(nxy,nxy),.05))); }
        ${decl}`)
      .replace('#include <map_fragment>', `vec3 alb=vec3(.5),emi=vec3(0.),N=normalize(vWN); float rgh=.8,met=0.,ao=1.; float bakedSun=sunVis(vW,uSunDir)*(1.-uCave)*(vW.y<0.?exp(max(vW.y,-400.)*.0055):1.);
        if(!gl_FrontFacing)N=-N;
        ${surf}
        diffuseColor.rgb=alb;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(rgh,.06,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=met;')
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(N,0.)).xyz);')
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=emi; ${transl}`)
      .replace('#include <opaque_fragment>', `if(uSea>.5){ float sd=distance(cameraPosition,vW),dp=clamp(-vW.y/260.,0.,1.); vec2 cq=vW.xz*.16+vW.y*.05; float c1=abs(vfbm(cq+uTime*.18)-.47),c2=abs(vfbm(cq*1.3-uTime*.15+7.)-.47); float ca=smoothstep(.075,.0,min(c1,c2))*max(N.y,.0)*exp(-dp*2.6); outgoingLight+=alb*vec3(.55,1.,.95)*ca*2.4*(1.-uNight*.8); vec3 sa=exp(-sd*vec3(.0125,.0046,.0038)); float cd=clamp(-cameraPosition.y/300.,0.,1.); vec3 sc=mix(vec3(.020,.30,.40),vec3(.004,.050,.115),cd)*mix(1.,.22,uNight); outgoingLight=outgoingLight*mix(vec3(1.),vec3(.62,.96,1.08),.75)*sa+sc*(1.-sa); }
#include <opaque_fragment>`)
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=ao*ao;')
      .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight ); directLight.color*=bakedSun;'));
  };
  m.customProgramCacheKey = () => key;
  return m;
}

// Fullscreen pass helper
const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const cam0 = new THREE.Camera(), scn = new THREE.Scene(), quad = new THREE.Mesh(tri); quad.frustumCulled = false; scn.add(quad);
export function pass(fragmentShader, uniforms = {}, extra = {}) {
  return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms, vertexShader: 'out vec2 vUv; void main(){vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'in vec2 vUv; layout(location=0) out vec4 o;\n' + fragmentShader, ...extra });
}
export function draw(r, mat, target = null, layer = 0) { quad.material = mat; r.setRenderTarget(target, layer); r.render(scn, cam0); }
