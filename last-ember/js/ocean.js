// STEPS 6, 7 and 12. Ocean from a real JONSWAP wave spectrum (inverse FFT every frame), screen-space reflections, and a planar mirror for the lake.
import * as THREE from 'three';
import { U, rng, LAKE, CITY, GLSL_NOISE, GLSL_SKY, GLSL_WORLD } from './core.js';
class Spectrum {
  constructor(n, Ls) { this.n = n; this.L = Ls; const g = 9.81, R = rng(5), ga = () => Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(6.28318 * R()); const N2 = n * n; this.h0r = new Float32Array(N2); this.h0i = new Float32Array(N2); this.w = new Float32Array(N2); this.kx = new Float32Array(N2); this.kz = new Float32Array(N2); this.ik = new Float32Array(N2);
    const wind = 15, fetch = 220000, wp = 22 * Math.pow(g * g / (wind * fetch), 1 / 3), al = .076 * Math.pow(wind * wind / (fetch * g), .22), dk = 6.28318 / Ls, wd = [.83, .56];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i, x = (i < n / 2 ? i : i - n) * dk, z = (j < n / 2 ? j : j - n) * dk, q = Math.hypot(x, z); this.kx[k] = x; this.kz[k] = z; if (q < 1e-6) continue; this.ik[k] = 1 / q; const w = Math.sqrt(g * q); this.w[k] = w; const sg = w <= wp ? .07 : .09, r = Math.exp(-Math.pow((w - wp) / (sg * wp), 2) / 2), S = al * g * g / Math.pow(w, 5) * Math.exp(-1.25 * Math.pow(wp / w, 4)) * Math.pow(3.3, r); const c = (x * wd[0] + z * wd[1]) / q, D = (c > 0 ? c * c : .12 * c * c) * 2 / Math.PI; const P = S * D * (.5 * Math.sqrt(g / q)) / q * dk * dk; const a = Math.sqrt(P); this.h0r[k] = ga() * a; this.h0i[k] = ga() * a; }
    const F = () => new Float32Array(N2); this.b = [F(), F(), F(), F(), F(), F()]; this.cs = new Float32Array(n); this.sn = new Float32Array(n); for (let i = 0; i < n; i++) { this.cs[i] = Math.cos(6.28318530718 * i / n); this.sn[i] = Math.sin(6.28318530718 * i / n); } this.rev = new Uint16Array(n); const lg = Math.log2(n); for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < lg; b++) if (i >> b & 1) r |= 1 << lg - 1 - b; this.rev[i] = r; }
    this.d = new Uint16Array(N2 * 4); this.s = new Uint16Array(N2 * 4); const T = (a, m) => { const t = new THREE.DataTexture(a, n, n, THREE.RGBAFormat, THREE.HalfFloatType); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = m ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.generateMipmaps = m; t.anisotropy = m ? 8 : 1; return t; }; this.disp = T(this.d, false); this.slope = T(this.s, true); this.update(0); }
  fft(re, im) { const n = this.n, { rev, cs, sn } = this; for (let dir = 0; dir < 2; dir++) { const st = dir ? n : 1, ln = dir ? 1 : n; for (let l = 0; l < n; l++) { const o = l * ln; for (let i = 0; i < n; i++) { const j = rev[i]; if (j > i) { const a = o + i * st, b = o + j * st; let t = re[a]; re[a] = re[b]; re[b] = t; t = im[a]; im[a] = im[b]; im[b] = t; } } for (let s = 2; s <= n; s <<= 1) { const h = s >> 1, q = n / s; for (let i = 0; i < n; i += s) for (let k = 0; k < h; k++) { const c = cs[k * q], d = sn[k * q], a = o + (i + k) * st, b = a + h * st, xr = re[b] * c - im[b] * d, xi = re[b] * d + im[b] * c; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; } } } } }
  update(t) { const n = this.n, N2 = n * n, [ar, ai, br, bi, cr, ci] = this.b; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i, m = ((n - j) % n) * n + (n - i) % n, c = Math.cos(this.w[k] * t), s = Math.sin(this.w[k] * t); const hr = (this.h0r[k] + this.h0r[m]) * c - (this.h0i[k] + this.h0i[m]) * s, hi = (this.h0i[k] - this.h0i[m]) * c + (this.h0r[k] - this.h0r[m]) * s; const kx = this.kx[k], kz = this.kz[k], q = this.ik[k]; // dx = i kx/k h, dz = i kz/k h
      const xr = -hi * kx * q, xi = hr * kx * q, zr = -hi * kz * q, zi = hr * kz * q; ar[k] = hr - xi; ai[k] = hi + xr; /* h + i dx */ br[k] = zr + hi * kz; bi[k] = zi - 0 * kz; br[k] = zr; bi[k] = zi; const sxr = -hi * kx, sxi = hr * kx, szr = -hi * kz, szi = hr * kz; cr[k] = sxr - szi; ci[k] = sxi + szr; }
    this.fft(ar, ai); this.fft(br, bi); this.fft(cr, ci); const hf = THREE.DataUtils.toHalfFloat, d = this.d, s = this.s, e = n / this.L / 2; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i, r = j * n + (i + 1) % n, l = j * n + (i + n - 1) % n, u = ((j + 1) % n) * n + i, w = ((j + n - 1) % n) * n + i; const jx = 1 - 1.1 * (ai[r] - ai[l]) * e, jz = 1 - 1.1 * (br[u] - br[w]) * e, jj = jx * jz - Math.pow(1.1 * (ai[u] - ai[w]) * e, 2); d[k * 4] = hf(-ai[k] * 1.1); d[k * 4 + 1] = hf(ar[k]); d[k * 4 + 2] = hf(-br[k] * 1.1); s[k * 4] = hf(cr[k]); s[k * 4 + 1] = hf(ci[k]); s[k * 4 + 2] = hf(Math.max(0, .82 - jj)); s[k * 4 + 3] = hf(cr[k] * cr[k] + ci[k] * ci[k]); } this.disp.needsUpdate = this.slope.needsUpdate = true; }
  height(x, z) { return 0; }
}
const FRAG = /* glsl */`
precision highp sampler3D; uniform sampler2D tC,tDisp,tSlope,tMir,tShadow; uniform highp sampler2D tD; uniform vec2 uRes; uniform mat4 uVP,uIVP,uMirM; uniform float uAmp,uL,uSSR,uPlan,uNear,uFar; varying vec3 vW; varying float vH; uniform mat4 uSM;
${GLSL_NOISE}${GLSL_SKY}${GLSL_WORLD}
float lin(float z){ z=z*2.-1.; return 2.*uNear*uFar/(uFar+uNear-z*(uFar-uNear)); }
vec3 wpos(vec2 uv,float z){ vec4 h=uIVP*vec4(uv*2.-1.,z*2.-1.,1.); return h.xyz/h.w; }
vec4 ssr(vec3 o,vec3 d){ if(uSSR<.5)return vec4(0); float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); float t=.6,pt=0.; for(int i=0;i<34;i++){ float st=max(.7,t*.20); float tt=t+st*j; vec3 p=o+d*tt; vec4 h=uVP*vec4(p,1.); if(h.w<=0.)break; vec2 uv=h.xy/h.w*.5+.5; if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)break; float zd=lin(textureLod(tD,uv,0.).r),zr=h.w; if(zr>zd&&zr-zd<st*3.+2.){ float a=pt,b=tt; for(int k=0;k<5;k++){ float m=(a+b)*.5; h=uVP*vec4(o+d*m,1.); uv=h.xy/h.w*.5+.5; if(h.w>lin(textureLod(tD,uv,0.).r))b=m;else a=m; } vec2 e=smoothstep(vec2(0.),vec2(.1),uv)*smoothstep(vec2(1.),vec2(.9),uv); return vec4(textureLod(tC,uv,0.).rgb,e.x*e.y); } pt=tt; t+=st; } return vec4(0); }
float shadowAt(vec3 p){ vec4 s=uSM*vec4(p,1.); if(any(lessThan(s.xy,vec2(.01)))||any(greaterThan(s.xy,vec2(.99)))||s.z>1.)return 1.; vec4 k=texture(tShadow,s.xy); return step(s.z-.002,dot(k,vec4(1./(256.*256.*256.),1./(256.*256.),1./256.,1.)*(255./256.))); }
void main(){
 vec2 suv=gl_FragCoord.xy/uRes; vec3 V=normalize(uCam-vW); float dist=distance(uCam,vW); vec3 N; float foam=0.,rough=.05; vec2 p=vW.xz;
#if KIND==0
 vec4 a=texture(tSlope,p/uL),b=texture(tSlope,mat2(.8,.6,-.6,.8)*p/uL*3.7+uTime*.004),c=texture(tSlope,mat2(.6,-.8,.8,.6)*p/uL*.27); vec2 s=(a.xy+b.xy*.42+c.xy*.55)*uAmp; float fd=exp(-dist*.00045); s*=mix(.30,1.,fd); N=normalize(vec3(-s.x,1.,-s.y)); rough=mix(.24,.07,fd); foam=smoothstep(.02,.55,a.z*1.4+b.z*.35+c.z*.3)*.9*uAmp;
#elif KIND==1
 vec2 s=vec2(0); float fd=exp(-dist*.002); for(int i=0;i<3;i++){ float k=.35*pow(2.4,float(i)); mat2 R=mat2(cos(float(i)*1.9),sin(float(i)*1.9),-sin(float(i)*1.9),cos(float(i)*1.9)); vec2 q=R*p*k+uTime*vec2(.35,.2)*(1.+float(i)*.4); float e=.08; float n0=vn(q); s+=vec2(vn(q+vec2(e,0))-n0,vn(q+vec2(0,e))-n0)/e*.028/(1.+float(i)*.4)*R; } s*=.35+.8*smoothstep(.4,.7,vfbm(p*.012+uTime*.01)); N=normalize(vec3(-s.x*fd,1.,-s.y*fd));
#else
 float pud=smoothstep(.30,.52,vfbm(p*.16)); vec2 q=p*3.; float n0=vn(q+uTime*.4); vec2 s=vec2(vn(q+vec2(.1,0)+uTime*.4)-n0,vn(q+vec2(0,.1)+uTime*.4)-n0)*.12; N=normalize(vec3(-s.x,1.,-s.y));
#endif
 float nv=max(dot(N,V),.02); vec3 R=reflect(-V,N); R.y=abs(R.y)+.004; float F=.02+.98*pow(1.-nv,5.); 
#if KIND==0
 F=mix(F,.02+.98*pow(1.-max(dot(vec3(0,1,0),V),.02),5.),.25); F*=mix(1.,.72,1.-fd);
#endif
 vec3 sky=skyColor(normalize(R)); vec3 refl=sky; 
#if KIND==1
 if(uPlan>.5){ vec4 m=uMirM*vec4(vW.x,${LAKE.y}.,vW.z,1.); vec2 mv=m.xy/m.w+N.xz*.09; refl=texture(tMir,mv).rgb; } else { vec4 r=ssr(vW,normalize(R)); refl=mix(sky,r.rgb,r.a); }
#else
 if(dist<2600.){ vec4 r=ssr(vW+vec3(0,.05,0),normalize(R)); refl=mix(sky,r.rgb,r.a); }
#endif
 float sv=sunVis(vW,uSunDir)*shadowAt(vW); vec3 H=normalize(V+uSunDir); float nh=max(dot(N,H),0.),al=rough*rough,dd=nh*nh*(al*al-1.)+1.; float spec=min(al*al/(3.1416*dd*dd)*F*.6,90.);
#if KIND==2
 float w=clamp(F*1.6+.05,0.,.9)*pud; gl_FragColor=vec4(refl*w+uSunCol*spec*sv*.12*pud,w*.85+pud*.12); return;
#else
 float z0=texture(tD,suv).r; vec3 g0=wpos(suv,z0); float th=min(distance(g0,vW),400.); vec2 ruv=suv+N.xz*.05*clamp(th*.12,0.,1.)*clamp(60./dist,0.,1.); float z1=texture(tD,ruv).r; vec3 g1=wpos(ruv,z1); if(g1.y>vW.y+.3||z1>=.9999){ruv=suv;g1=g0;} else th=min(distance(g1,vW),400.); if(z0>=.9999)th=400.;
 vec3 ab=exp(-th*vec3(.30,.085,.062)*.9); vec3 sc=mix(vec3(.004,.030,.042),vec3(.012,.095,.100),clamp(vH*.16+.25,0.,1.))*(uHor*1.1+uZen+uSunCol*.10*sv); sc+=vec3(.01,.10,.085)*uSunCol*pow(max(dot(-V,uSunDir),0.),3.)*max(vH+.6,0.)*.16*sv; vec3 body=texture(tC,ruv).rgb*ab+sc*(1.-ab.g);
 vec3 col=mix(body,refl,F)+uSunCol*spec*sv;
 // foam on breaking crests and along every shore
 float bub=vfbm(p*1.1+uTime*.12)*.6+vfbm(p*3.7-uTime*.2)*.4; float dep=vW.y-g1.y;
#if KIND==0
 float sh=smoothstep(3.4,.0,dep)*(.55+.45*sin(dep*2.4+uTime*1.3+vfbm(p*.06)*9.)); foam=max(foam,sh); 
#else
 foam=smoothstep(.7,0.,dep)*.4;
#endif
 foam*=smoothstep(.34,.62,bub+foam*.25); col=mix(col,(uSunCol*.24*sv*max(uSunDir.y+.25,0.)*2.+uHor*.6+uZen*.6)*.85,clamp(foam,0.,.92)*exp(-dist*.0007)); gl_FragColor=vec4(col,1.);
#endif
}`;
export function buildWater(scene, n) {
  const sp = new Spectrum(n, 210), F = v => ({ value: v }), uni = { ...U, tC: F(null), tD: F(null), tDisp: F(sp.disp), tSlope: F(sp.slope), tMir: F(null), tShadow: F(null), uSM: F(new THREE.Matrix4()), uRes: F(new THREE.Vector2()), uVP: F(new THREE.Matrix4()), uIVP: F(new THREE.Matrix4()), uMirM: F(new THREE.Matrix4()), uL: F(210), uSSR: F(1), uPlan: F(1), uNear: F(.5), uFar: F(14000), uAmp: F(1) };
  const mk = (k, v, o = {}) => new THREE.ShaderMaterial({ uniforms: uni, defines: { KIND: k }, vertexShader: v, fragmentShader: FRAG, ...o });
  const rings = 150, seg = 180, pos = [], id = []; for (let j = 0; j < rings; j++) { const r = 2 * Math.pow(6500, j / (rings - 1)) - (j ? 0 : 2); for (let i = 0; i < seg; i++) { const a = (i + (j % 2) * .5) / seg * 6.28318; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); } } for (let j = 0; j < rings - 1; j++) for (let i = 0; i < seg; i++) { const a = j * seg + i, b = j * seg + (i + 1) % seg, c = a + seg, d = b + seg; id.push(a, b, c, b, d, c); }
  const og = new THREE.BufferGeometry(); og.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); og.setIndex(id);
  const ocean = new THREE.Mesh(og, mk(0, `uniform sampler2D tDisp; uniform float uL,uTime,uAmp; uniform vec3 uCam; varying vec3 vW; varying float vH; void main(){ vec3 p=position; p.xz+=uCam.xz; float r=length(position.xz); vec3 a=texture2D(tDisp,p.xz/uL).xyz*smoothstep(1500.,300.,r); vec3 c=texture2D(tDisp,mat2(.6,-.8,.8,.6)*p.xz/uL*.27).xyz*smoothstep(4000.,900.,r); vec3 q=p+(a+c*.8)*uAmp; vW=q; vH=q.y; gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`, { side: THREE.DoubleSide })); ocean.frustumCulled = false; scene.add(ocean);
  const flat = 'varying vec3 vW; varying float vH; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vH=0.; gl_Position=projectionMatrix*viewMatrix*w; }'; const lg = new THREE.CircleGeometry(1.32, 72); lg.rotateX(-Math.PI / 2); lg.scale(LAKE.rx, 1, LAKE.rz); const lake = new THREE.Mesh(lg, mk(1, flat)); lake.position.set(LAKE.x, LAKE.y, LAKE.z); scene.add(lake);
  const sg = new THREE.RingGeometry(94, 236, 96, 4); sg.rotateX(-Math.PI / 2); const street = new THREE.Mesh(sg, mk(2, flat, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })); street.position.set(CITY.x, CITY.y + .05, CITY.z); street.renderOrder = 1; scene.add(street);
  const mrt = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 0 }), mc = new THREE.PerspectiveCamera(); uni.tMir.value = mrt.texture;
  const api = { ocean, lake, street, uni, sp, mrt, planar: 1, waveY(x, z) { return 0; },
    mirror(r, main, cam, prep) { // render the world again from below the lake, clipped at the water line
      const P = LAKE.y, dv = new THREE.Vector3(LAKE.x, P, LAKE.z), d = cam.position.distanceTo(dv), fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); if (!api.planar || d > 1500 || cam.position.y < P + .2 || !fr.intersectsSphere(new THREE.Sphere(dv, 420))) return false;
      const look = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion), up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion); look.y *= -1; up.y *= -1; mc.position.set(cam.position.x, 2 * P - cam.position.y, cam.position.z); mc.up.copy(up); mc.lookAt(mc.position.clone().add(look)); mc.near = cam.near; mc.far = cam.far; mc.aspect = cam.aspect; mc.fov = cam.fov; mc.updateMatrixWorld(); mc.projectionMatrix.copy(cam.projectionMatrix);
      uni.uMirM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse);
      const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(P - .3)).applyMatrix4(mc.matrixWorldInverse), cp = new THREE.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), e = mc.projectionMatrix.elements, q = new THREE.Vector4((Math.sign(cp.x) + e[8]) / e[0], (Math.sign(cp.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); cp.multiplyScalar(2 / cp.dot(q)); e[2] = cp.x; e[6] = cp.y; e[10] = cp.z + 1; e[14] = cp.w; mc.projectionMatrixInverse.copy(mc.projectionMatrix).invert();
      prep(mc); const a = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.setRenderTarget(mrt); r.render(main, mc); r.shadowMap.autoUpdate = a; return true; },
    bind(post, cam, sky) { uni.tC.value = post.scene.texture; uni.tD.value = post.scene.depthTexture; uni.uRes.value.set(post.w, post.h); uni.uVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); uni.uIVP.value.copy(uni.uVP.value).invert(); const s = sky.sun.shadow; uni.tShadow.value = s.map ? s.map.texture : null; uni.uSM.value.copy(s.matrix); } };
  return api;
}
