// STEP 2. Ridged multifractal mountains + hydraulic erosion, drawn as level-of-detail chunks.
import * as THREE from 'three';
import { FORT, Z, WORLD, N, CELL, CITY, LAKE, VOLCANO, U, noise2, fbm2, smooth, clamp, lerp, rng, pbr, pass, draw } from './core.js';
const W = N + 1, H = new Float32Array(W * W);
export const heights = H;

function ridged(x, y) { let s = 0, a = 1, w = 1, t = 0; for (let i = 0; i < 7; i++) { let v = 1 - Math.abs(noise2(x, y)); v *= v * w; s += v * a; t += a; w = clamp(v * 2.2, 0, 1); a *= .5; x = x * 2.07 + 5.3; y = y * 2.07 - 8.1; } return s / t; }
export const lakeD = (x, z) => { if (Z.on) return 9; const a = Math.atan2(z - LAKE.z, x - LAKE.x), k = 1 + .13 * Math.sin(a * 3 + 1) + .07 * Math.sin(a * 5 + 2.2); return Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz) / k; };
function raw(x, z) {
  const r = Math.hypot(x, z), wx = fbm2(x / 900 + 3, z / 900, 4) * 330, wz = fbm2(x / 900 - 11, z / 900 + 7, 4) * 330;
  const coast = smooth(2850, 2050, r + fbm2(x / 700, z / 700 + 40, 5) * 900);
  // keep a valley open to the north so the low sun shines through it onto the city
  const a = Math.atan2(x - 60, -z), valley = Math.exp(-Math.pow((a - .3) / .4, 2)) * smooth(100, 700, -z + 400);
  const mm = smooth(430, 1250, r) * (1 - .97 * valley);
  const rg = ridged((x + wx) / 1500 + 2.7, (z + wz) / 1500 + 6.1);
  const hills = 52 + fbm2(x / 520, z / 520, 6) * 74 * (1 - valley * .7) - valley * 34 * smooth(700, 2000, r);
  let h = hills + Math.pow(rg, 1.6) * 860 * mm * (.72 + .5 * noise2(x / 1300 + 9, z / 1300));
  h = lerp(-75 - 30 * fbm2(x / 300, z / 300, 3), h, coast);
  // volcano
  const vd = Math.hypot(x - VOLCANO.x, z - VOLCANO.z) * (1 + .12 * noise2(x / 160, z / 160)), va = Math.atan2(z - VOLCANO.z, x - VOLCANO.x);
  if (vd < 1000) { const gul = Math.abs(noise2(va * 5 + 3, vd / 420)) * 46 * smooth(90, 260, vd); let c = VOLCANO.h * Math.pow(clamp(1 - vd / 1000, 0, 1), 1.75) * 1.2 + 25 - gul; if (vd < 150) c = Math.min(c, lerp(VOLCANO.h * .72, c, smooth(85, 150, vd))); h = lerp(Math.max(h * smooth(300, 900, vd), c), h, smooth(780, 1000, vd)); }
  return h;
}
function flatten() {
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
    const x = (i - N / 2) * CELL, z = (j - N / 2) * CELL, r = Math.hypot(x, z), k = j * W + i; if (r > 1450) continue; let h = H[k]; h = lerp(h, FORT.y, smooth(270, 180, Math.hypot(x - FORT.x, z - FORT.z)));
    h = lerp(h, CITY.y, smooth(430, 262, r)); h += 34 * smooth(92, 52, r);
    const d = lakeD(x, z); h = lerp(h, Math.max(h, LAKE.y + 5 + noise2(x / 60, z / 60) * 3), smooth(1.75, 1.35, d)); if (d < 1.12) h = lerp(LAKE.y - 26 * (1 - d * d * .85), h, smooth(.9, 1.12, d)); H[k] = h;
  }
}
function erode(count) {
  const R = rng(77), E = 3; const lim = N - E - 2;
  for (let n = 0; n < count; n++) {
    let x = E + R() * (lim - E), y = E + R() * (lim - E), dx = 0, dy = 0, v = 1, w = 1, s = 0;
    for (let l = 0; l < 42; l++) {
      const i = x | 0, j = y | 0, u = x - i, t = y - j, k = j * W + i, a = H[k], b = H[k + 1], c = H[k + W], d = H[k + W + 1];
      const gx = (b - a) * (1 - t) + (d - c) * t, gy = (c - a) * (1 - u) + (d - b) * u, h = a * (1 - u) * (1 - t) + b * u * (1 - t) + c * (1 - u) * t + d * u * t; if (h < -4) break;
      dx = dx * .1 - gx * .9; dy = dy * .1 - gy * .9; const q = Math.hypot(dx, dy); if (q < 1e-6) break; dx /= q; dy /= q; x += dx; y += dy; if (x < E || y < E || x > lim || y > lim) break;
      const i2 = x | 0, j2 = y | 0, u2 = x - i2, t2 = y - j2, k2 = j2 * W + i2, nh = H[k2] * (1 - u2) * (1 - t2) + H[k2 + 1] * u2 * (1 - t2) + H[k2 + W] * (1 - u2) * t2 + H[k2 + W + 1] * u2 * t2, dh = nh - h;
      const cap = Math.max(-dh * v * w * 3.5, .02);
      if (s > cap || dh > 0) { const m = dh > 0 ? Math.min(dh, s) : (s - cap) * .3; s -= m; H[k] += m * (1 - u) * (1 - t); H[k + 1] += m * u * (1 - t); H[k + W] += m * (1 - u) * t; H[k + W + 1] += m * u * t; }
      else { const m = Math.min((cap - s) * .42, -dh) / 9; for (let q2 = -1; q2 < 2; q2++) for (let q1 = -1; q1 < 2; q1++) H[k + q2 * W + q1] -= m; s += m * 9; }
      v = Math.sqrt(Math.max(v * v - dh * .4, .05)); if (v > 6) v = 6; w *= .975;
    }
  }
}
export function height(x, z) { if (Z.on) return Z.on.y; const gx = clamp(x / CELL + N / 2, 0, N - .001), gz = clamp(z / CELL + N / 2, 0, N - .001), i = gx | 0, j = gz | 0, u = gx - i, t = gz - j, k = j * W + i; return (H[k] * (1 - u) + H[k + 1] * u) * (1 - t) + (H[k + W] * (1 - u) + H[k + W + 1] * u) * t; }
export function slope(x, z) { const e = CELL; return 1 / Math.hypot(1, (height(x + e, z) - height(x - e, z)) / (2 * e), (height(x, z + e) - height(x, z - e)) / (2 * e)); }

export function buildHeights(droplets) {
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) H[j * W + i] = raw((i - N / 2) * CELL, (j - N / 2) * CELL);
  erode(droplets); for (let q = 0; q < 1; q++) { const C = H.slice(); for (let j = 1; j < N; j++) for (let i = 1; i < N; i++) { const k = j * W + i; H[k] = C[k] * .52 + (C[k - 1] + C[k + 1] + C[k - W] + C[k + W]) * .12; } } flatten();
  const nt = new Uint16Array(W * W * 4), hf = THREE.DataUtils.toHalfFloat;
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const k = j * W + i, l = H[i ? k - 1 : k], r = H[i < N ? k + 1 : k], u = H[j ? k - W : k], d = H[j < N ? k + W : k], c = H[k]; const nx = (l - r) / (2 * CELL), nz = (u - d) / (2 * CELL); nt[k * 4] = hf(nx); nt[k * 4 + 1] = hf(nz); nt[k * 4 + 2] = hf(c); nt[k * 4 + 3] = hf(clamp((l + r + u + d) * .25 - c, -20, 20)); }
  const ht = new THREE.DataTexture(H, W, W, THREE.RedFormat, THREE.FloatType); ht.needsUpdate = true; U.uHeight.value = ht;
  const n = new THREE.DataTexture(nt, W, W, THREE.RGBAFormat, THREE.HalfFloatType); n.minFilter = THREE.LinearMipmapLinearFilter; n.magFilter = THREE.LinearFilter; n.generateMipmaps = true; n.anisotropy = 4; n.needsUpdate = true; U.uNormT.value = n;
}
// Mountain shadows + ambient occlusion, re-baked whenever the sun moves
let lightRT, lightMat;
export function bakeLight(r) {
  if (!lightRT) { lightRT = new THREE.WebGLRenderTarget(1024, 1024, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter });
    lightMat = pass(/* glsl */`uniform highp sampler2D uHeight; uniform vec3 uSunDir; float H(vec2 p){ivec2 i=ivec2(clamp(p,vec2(0),vec2(${N}.)));return texelFetch(uHeight,i,0).r;} float HB(vec2 g){g=clamp(g,vec2(0),vec2(${N}.)-.01);vec2 f=fract(g);g=floor(g);return mix(mix(H(g),H(g+vec2(1,0)),f.x),mix(H(g+vec2(0,1)),H(g+vec2(1,1)),f.x),f.y);}
      void main(){vec2 g=vUv*${N}.; float h0=HB(g); vec2 d=normalize(uSunDir.xz); float sl=uSunDir.y/length(uSunDir.xz)*${CELL.toFixed(4)}; float m=-200.,t=1.5; for(int i=0;i<110;i++){m=max(m,HB(g+d*t)-t*sl); t+=1.+t*.035;}
      float ao=0.; for(int a=0;a<12;a++){float an=float(a)*.5236;vec2 q=vec2(cos(an),sin(an));float mx=0.;for(int s=1;s<9;s++){float l=float(s*s)*.55+.6;mx=max(mx,(HB(g+q*l)-h0)/(l*${CELL.toFixed(4)}));}ao+=1.-mx/sqrt(1.+mx*mx);} o=vec4(m,clamp(ao/12.,0.,1.),0.,1.);}`, { uHeight: U.uHeight, uSunDir: U.uSunDir }); }
  draw(r, lightMat, lightRT); r.setRenderTarget(null); U.uLightT.value = lightRT.texture;
}

const SURF = /* glsl */`
 vec2 huv=(vW.xz/WORLD+.5)*${N}./${W}.+.5/${W}.; vec4 nt=texture(uNormT,huv); vec3 n0=normalize(vec3(nt.x,1.,nt.y)); float slope=n0.y, hgt=vW.y; float dist=distance(vW,uCam);
 float big=vfbm(vW.xz*.006), mid=vfbm(vW.xz*.045+9.); vec2 p=vW.xz;
 float vd=distance(p,vec2(${VOLCANO.x}.,${VOLCANO.z}.)); float volc=smoothstep(900.,520.,vd+big*220.);
 float city=smoothstep(262.,242.,length(p)+mid*14.);
 float wRock=smoothstep(.84,.70,slope+ (mid-.45)*.16); wRock=max(wRock,smoothstep(1.2,-1.6,nt.w)*0.);
 float wSnow=smoothstep(285.,365.,hgt+(big-.45)*150.+nt.w*9.)*smoothstep(.56,.72,slope+(mid-.45)*.2)*(1.-volc);
 float wSand=smoothstep(11.,4.,hgt+mid*7.);
 vec2 lq=(p-vec2(${LAKE.x}.,${LAKE.z}.))/vec2(${LAKE.rx}.,${LAKE.rz}.); wSand=max(wSand,smoothstep(1.35,1.2,length(lq))*smoothstep(${LAKE.y + 3.2},${LAKE.y + 1.2},hgt+mid*1.5));
 float wDirt=smoothstep(.56,.68,vfbm(p*.016+31.))*.9;
 // top-down layers at two scales to hide tiling
 vec2 u1=p*.19,u2=mat2(.8,.6,-.6,.8)*p*.043; float fz=smoothstep(25.,170.,dist);
 vec4 gA=mix(texA(u1,1.),texA(u2,1.),.35+.5*fz),gB=mix(texB(u1,1.),texB(u2,1.),.35+.5*fz);
 vec3 gt=mix(vec3(.75,.95,.6),vec3(1.75,1.35,.62),smoothstep(.3,.72,big)); gA.rgb*=gt*(.8+.45*mid);
 vec4 dA=texA(u1*1.1,4.),dB=texB(u1*1.1,4.); float k=smoothstep(.35,.65,wDirt+(dA.a-gA.a)*.5); vec4 A=mix(gA,dA,k),B=mix(gB,dB,k);
 if(wSand>.01){vec4 a=texA(u1*.8,3.),b=texB(u1*.8,3.);k=smoothstep(.3,.7,wSand+(a.a-A.a)*.3);A=mix(A,a,k);B=mix(B,b,k);float wet=smoothstep(2.6,.4,hgt);A.rgb*=1.-.45*wet;B.z*=1.-.6*wet;}
 if(volc>.01){vec4 a=mix(texA(u1*.5,5.),texA(u2*.7,5.),.5),b=mix(texB(u1*.5,5.),texB(u2*.7,5.),.4);A=mix(A,a,volc);B=mix(B,b,volc);}
 vec3 Nn=normalize(vec3(n0.x+B.x*1.15,n0.y,n0.z+B.y*1.15));
 // triplanar rock at two scales
 if(wRock>.01){ vec3 bw=pow(abs(n0),vec3(4.));bw/=bw.x+bw.y+bw.z; float rl=mix(0.,5.,step(.5,volc)); vec4 a=vec4(0),b=vec4(0); vec3 rn=vec3(0); float s=.055;
  vec4 ax=mix(texA(vW.zy*s,rl),texA(vW.zy*s*.21,rl),.4),bx=mix(texB(vW.zy*s,rl),texB(vW.zy*s*.21,rl),.45),az=mix(texA(vW.xy*s,rl),texA(vW.xy*s*.21,rl),.4),bz=mix(texB(vW.xy*s,rl),texB(vW.xy*s*.21,rl),.45),ay=texA(p*s,rl),by=texB(p*s,rl);
  a=ax*bw.x+ay*bw.y+az*bw.z; b=bx*bw.x+by*bw.y+bz*bw.z; rn=normalize(n0+1.5*(vec3(0.,bx.y,bx.x)*bw.x+vec3(by.x,0.,by.y)*bw.y+vec3(bz.x,bz.y,0.)*bw.z));
  a.rgb*=mix(vec3(1.),mix(vec3(.86,.82,.8),vec3(1.22,1.08,.9),big),1.-volc); k=smoothstep(.25,.75,wRock+(a.a-A.a)*.45); A=mix(A,a,k);B=mix(B,b,k);Nn=normalize(mix(Nn,rn,k)); }
 if(wSnow>.01){vec4 a=texA(u1*.45,2.),b=texB(u1*.45,2.);k=smoothstep(.3,.62,wSnow*1.15+(a.a-A.a)*.45);A=mix(A,a,k);B=mix(B,b,k);Nn=normalize(mix(Nn,vec3(n0.x+b.x*.8,n0.y,n0.z+b.y*.8),k));}
 if(city>.01){vec4 a=texA(p*.16,10.),b=texB(p*.16,10.);float pt=smoothstep(.62,.5,mid);A=mix(A,a,city*mix(.65,1.,pt)*step(.75,slope));B=mix(B,b,city*pt);Nn=normalize(mix(Nn,vec3(n0.x+b.x,n0.y,n0.z+b.y),city));}
 alb=A.rgb; N=Nn; rgh=B.z; ao=B.w*terrAO(p);
 float sc=texture(uBurnT,p/WORLD+.5).r; if(sc>.01){ float nn=vfbm(p*.55); float c=smoothstep(.10,.50,sc+(nn-.45)*.5); alb=mix(alb,vec3(.022,.019,.017)*(.6+nn),c*.92); rgh=mix(rgh,.95,c); float fr=smoothstep(.66,.95,sc); emi+=vec3(1.,.20,.03)*fr*smoothstep(.50,.72,vfbm(p*1.7+uTime*.25))*6.; }
 // lava veins and the crater
 if(volc>.05){ float vn1=abs(vfbm(p*.018+vfbm(p*.01)*2.)-.47); float vein=smoothstep(.022,.0,vn1)*smoothstep(520.,150.,vd)*smoothstep(.62,.2,texA(u1*.5,5.).a+.1); float pool=smoothstep(104.,84.,vd+mid*16.); float cr=vfbm(p*.05+uTime*.03)+.4*vfbm(p*.16-uTime*.05); float hot=max(vein,pool*smoothstep(.42,.78,cr)+pool*.12); emi+=vec3(1.,.17,.025)*hot*6.+vec3(1.,.5,.1)*pow(hot,4.)*3.; }
`;
export function buildTerrain(scene) {
  const S = 16, CH = WORLD / S, mat = pbr({ key: 'terrain', surf: SURF, decl: 'uniform sampler2D uBurnT;',
    vdecl: 'attribute float skirt;', vert: `{ vec3 wp=(modelMatrix*vec4(position,1.)).xyz; ivec2 tc=ivec2(round(wp.xz/CELL+${N / 2}.)); transformed.y=texelFetch(uHeight,clamp(tc,ivec2(0),ivec2(${N})),0).r-skirt*14.; }` });
  const geos = [64, 32, 16, 8].map(n => {
    const p = [], s = [], id = [], g = new THREE.BufferGeometry(), m = n + 3; // one extra ring forms the skirt
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const a = clamp(i - 1, 0, n), b = clamp(j - 1, 0, n); p.push(a * CH / n, 0, b * CH / n); s.push(i == 0 || j == 0 || i == m - 1 || j == m - 1 ? n < 64 ? 2.5 : 1 : 0); }
    for (let j = 0; j < m - 1; j++) for (let i = 0; i < m - 1; i++) { const a = j * m + i; id.push(a, a + m, a + 1, a + 1, a + m, a + m + 1); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(p.length).map((_, i) => i % 3 == 1 ? 1 : 0), 3)); g.setAttribute('skirt', new THREE.Float32BufferAttribute(s, 1)); g.setIndex(id); return g;
  });
  const chunks = [];
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    let lo = 1e9, hi = -1e9; const n = N / S; for (let b = 0; b <= n; b++) for (let a = 0; a <= n; a++) { const h = H[(j * n + b) * W + i * n + a]; lo = Math.min(lo, h); hi = Math.max(hi, h); }
    if (hi < -30) continue; const m = new THREE.Mesh(geos[0], mat); m.position.set(i * CH - WORLD / 2, 0, j * CH - WORLD / 2); m.receiveShadow = true;
    const c = new THREE.Vector3(CH / 2, (lo + hi) / 2, CH / 2), sp = new THREE.Sphere(c, Math.hypot(CH * .71, (hi - lo) / 2 + 20)); m.userData = { sp }; m.frustumCulled = false; scene.add(m); m.updateMatrixWorld(); m.matrixAutoUpdate = false; chunks.push(m);
  }
  const fr = new THREE.Frustum(), pm = new THREE.Matrix4(), s2 = new THREE.Sphere();
  return { mat, chunks, update(cam, q = 1) { if (Z.on) { for (const m of chunks) m.visible = false; return; } fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); for (const m of chunks) { s2.copy(m.userData.sp); s2.center.add(m.position); m.visible = fr.intersectsSphere(s2); const d = Math.max(0, s2.center.distanceTo(cam.position) - s2.radius) / q; m.geometry = geos[d < 420 ? 0 : d < 1000 ? 1 : d < 2200 ? 2 : 3]; } } };
}
